import type { CSSProperties, ReactNode } from "react";
import { composeCard, templateKey, type TemplateManifest } from "@wedding/core";
import { InvitationCard } from "@wedding/templates";
import { getContainer } from "@web/composition";
import { fullSampleCard, SAMPLE_WISHES, sampleCard, setsFor, startSet } from "@web/lib/sample-card";
import { DeviceSwitch, DeviceView } from "../device-view";
import { SampleBar } from "./sample-bar";

/** Thiệp hoàn chỉnh với tên và ảnh mẫu. Trang gọi tự kiểm người xem có được mở mẫu này không. Có `device` thì có nút chuyển Điện thoại / Máy tính. */
export async function SampleView({ template, photoSet, path, bare = false, device, children }: { template: TemplateManifest; photoSet: string | undefined; path: string; bare?: boolean; device?: "phone" | "desktop"; children: ReactNode }) {
  const c = getContainer();
  const profile = await c.agencyProfile.get();
  const sets = setsFor(template.id);
  const set = sets.find((s) => s.id === photoSet)?.id ?? startSet(template.id);
  const { content, assets } = (template.design ? fullSampleCard : sampleCard)(set);
  const card = (
    <InvitationCard
      templateKey={templateKey(template)}
      version={set}
      card={composeCard(content, assets, template, { now: c.clock.now(), studio: { name: profile.name, url: "/" } })}
      mode="sample"
      slug=""
      guestName={null}
      guestKey={null}
      previous={null}
      open={false}
      wishes={template.design ? SAMPLE_WISHES : []}
    />
  );
  const desktop = device === "desktop";
  const here = `${path}?anh=${set}`;
  return (
    <>
      {/* Trong khung, link trên thiệp mở ra cả trang chứ không mở trong khung */}
      {bare && <base target="_top" />}
      {bare && <style>{"html{scrollbar-width:none}"}</style>}
      {device && !bare ? (
        <DeviceView src={`${here}&khung=1`} desktop={desktop}>
          {card}
        </DeviceView>
      ) : (
        card
      )}
      {!bare && (
        <div className="choose" style={{ "--w": profile.brand.primary } as CSSProperties}>
          {device && <DeviceSwitch phone={here} wide={`${here}&may=tinh`} desktop={desktop} />}
          <SampleBar path={path} keep={desktop ? "&may=tinh" : ""} set={set} sets={sets}>
            {children}
          </SampleBar>
        </div>
      )}
    </>
  );
}
