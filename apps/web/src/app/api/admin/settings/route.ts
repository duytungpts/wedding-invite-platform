import { UpdateAgencyProfile, ValidationError } from "@wedding/core";
import { removeLogo, saveLogo } from "@web/adapters/logo-storage";
import { resolveMediaRoot } from "@web/adapters/sharp-media-storage";
import { adminRoute } from "@web/lib/api";

export const PUT = adminRoute(async (req, _id, c) => {
  const form = await req.formData().catch(() => null);
  if (!form) throw new ValidationError("Dữ liệu không hợp lệ");
  const file = form.get("logo");
  const old = (await c.agencyProfile.get()).logoKey;
  const update = new UpdateAgencyProfile({ profiles: c.agencyProfile, license: c.license, clock: c.clock });
  const text = (key: string) => String(form.get(key) ?? "");
  const base = {
    name: text("name"),
    color: text("color"),
    contact: { phone: text("phone"), zalo: text("zalo"), address: text("address"), facebook: text("facebook") },
  };

  if (file instanceof File && file.size > 0) {
    const logoKey = await saveLogo(resolveMediaRoot(), c.agencyId, Buffer.from(await file.arrayBuffer()));
    try {
      await update.execute({ ...base, logoKey });
    } catch (err) {
      await removeLogo(resolveMediaRoot(), logoKey);
      throw err;
    }
  } else if (form.get("removeLogo")) await update.execute({ ...base, logoKey: null });
  else return update.execute(base);
  if (old) await removeLogo(resolveMediaRoot(), old);
});
