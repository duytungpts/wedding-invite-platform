import { describe, expect, it } from "vitest";
import { UnknownTemplateError } from "../agency/entities";
import { AddInvitationMedia, CleanUnusedMedia, MediaInUseError, QuotaExceededError, RemoveInvitationMedia, toPhotoAssets, ValidationError } from "../media/use-cases";
import { ContentError } from "../shared-kernel/content.schema";
import {
  FixedClock, fullContent, InMemoryGuestRepository, InMemoryInvitationRepository, InMemoryMediaStore, invitationRow,
  makeSequentialCodeFactory, makeSequentialIdFactory, publishedRow, StaticLicenseVerifier,
} from "../testing/in-memory";
import { hasUnpublishedChanges } from "./entities";
import { NotFoundError, PolicyBlockedError, StaleDraftError, TemplateNotAllowedError } from "./errors";
import {
  AddGuests, CreateInvitation, CreateReviewLink, GetPublicInvitation, GetReviewInvitation, IncompleteInvitationError, PublishInvitation, SaveDraft,
} from "./use-cases";

const ME = { invitationId: "inv-1", agencyId: "local" };

function setup(status: "active" | "lapsed" = "active", at = "2027-01-01T03:00:00Z") {
  const clock = new FixedClock(new Date(at));
  const repo = new InMemoryInvitationRepository();
  const store = new InMemoryMediaStore();
  const deps = { repo, clock, license: new StaticLicenseVerifier(status), makeId: makeSequentialIdFactory(), makeCode: makeSequentialCodeFactory() };
  const media = { ...deps, store, invitations: repo, quotaBytes: 1000 };
  const publish = new PublishInvitation({ ...deps, assets: async (id) => toPhotoAssets(await store.listByInvitation(id)) });
  const cover = () => store.put({ id: "bia", agencyId: "local", invitationId: "inv-1", buffer: Buffer.alloc(10) });
  return { clock, repo, store, deps, media, publish, cover };
}

describe("tạo thiệp", () => {
  const input = { agencyId: "local", brideName: " Thu Hà ", groomName: "Đức Minh", weddingDate: "2027-03-20", templateId: "khoi-mau" };

  it("đường dẫn có phần ngẫu nhiên, nháp mang tên và ngày cưới", async () => {
    const { deps, repo } = setup();
    const { invitationId, slug } = await new CreateInvitation(deps).execute(input);
    expect(slug).toBe("thu-ha-duc-minh-aaa1");
    expect(await repo.byId(invitationId, "local")).toMatchObject({ templateKey: "khoi-mau@1", revision: 1, published: null, draft: { couple: { bride: { name: "Thu Hà" }, weddingDate: "2027-03-20" } } });
  });
  it("trùng đường dẫn thì tự lấy mã khác", async () => {
    const { deps, repo } = setup();
    await repo.create(invitationRow({ slug: "thu-ha-duc-minh-aaa1" }));
    expect((await new CreateInvitation(deps).execute(input)).slug).toBe("thu-ha-duc-minh-aaa2");
  });
  it("mẫu không có, ngày sai hoặc site hết hạn đều bị từ chối và không tạo gì", async () => {
    const { deps, repo } = setup();
    await expect(new CreateInvitation(deps).execute({ ...input, templateId: "classic" })).rejects.toThrow(UnknownTemplateError);
    await expect(new CreateInvitation(deps).execute({ ...input, weddingDate: "2027-02-30" })).rejects.toThrow(ContentError);
    await expect(new CreateInvitation(setup("lapsed").deps).execute(input)).rejects.toThrow(PolicyBlockedError);
    expect(await repo.listForAdmin("local")).toEqual([]);
  });

  it("mẫu ngoài gói bị từ chối ở máy chủ, dù gửi thẳng yêu cầu", async () => {
    const { deps, repo } = setup();
    const license = new StaticLicenseVerifier("active", ["mau-khac"]);
    await expect(new CreateInvitation({ ...deps, license }).execute(input)).rejects.toThrow(TemplateNotAllowedError);
    expect(await repo.listForAdmin("local")).toEqual([]);
  });
});

describe("quyền dùng mẫu của thiệp đã tạo", () => {
  const license = new StaticLicenseVerifier("active", []);
  const put = { ...ME, baseRevision: 1, templateId: "khoi-mau", content: fullContent({ message: "Mới" }) };

  it("mất quyền với mẫu vẫn sửa và xuất bản lại được", async () => {
    const { deps, repo, store, cover } = setup();
    await repo.create(invitationRow());
    await cover();
    expect(await new SaveDraft({ ...deps, license }).execute(put)).toEqual({ revision: 2 });
    const publish = new PublishInvitation({ ...deps, license, assets: async (id) => toPhotoAssets(await store.listByInvitation(id)) });
    expect(await publish.execute({ ...ME, revision: 2 })).toMatchObject({ revision: 2 });
  });

  it("không đổi thiệp đang có sang mẫu ngoài gói được", async () => {
    const { deps, repo } = setup();
    await repo.create(invitationRow({ templateKey: "mau-cu@1" }));
    await expect(new SaveDraft({ ...deps, license }).execute(put)).rejects.toThrow(TemplateNotAllowedError);
    expect((await repo.byId("inv-1", "local"))?.templateKey).toBe("mau-cu@1");
    expect(await new SaveDraft(deps).execute(put)).toEqual({ revision: 2 });
  });
});

describe("lưu nháp và xuất bản", () => {
  it("hai người cùng sửa: người lưu sau bị báo, không ghi đè", async () => {
    const { deps, repo } = setup();
    await repo.create(invitationRow());
    const save = new SaveDraft(deps);
    const put = (message: string) => save.execute({ ...ME, baseRevision: 1, templateId: "khoi-mau", content: fullContent({ message }) });
    expect(await put("Bản A")).toEqual({ revision: 2 });
    await expect(put("Bản B")).rejects.toThrow(StaleDraftError);
    expect((await repo.byId("inv-1", "local"))?.draft.message).toBe("Bản A");
  });

  it("sửa thiệp đã gửi thì khách vẫn thấy bản cũ cho đến khi xuất bản lại", async () => {
    const { deps, repo, publish, cover } = setup();
    await cover();
    await repo.create(invitationRow());
    await publish.execute({ ...ME, revision: 1 });
    await new SaveDraft(deps).execute({ ...ME, baseRevision: 1, templateId: "khoi-mau", content: fullContent({ message: "Mới" }) });
    const see = async () => (await new GetPublicInvitation(deps).execute({ slug: "thu-ha-duc-minh-ab12", agencyId: "local" }))!.invitation;
    expect((await see()).published.content.message).not.toBe("Mới");
    expect(hasUnpublishedChanges(await see())).toBe(true);
    await publish.execute({ ...ME, revision: 2 });
    expect((await see()).published.content.message).toBe("Mới");
    expect(hasUnpublishedChanges(await see())).toBe(false);
  });

  it("thiếu thông tin hoặc ảnh bìa đã mất thì không xuất bản", async () => {
    const { repo, publish } = setup();
    await repo.create(invitationRow());
    const err = await publish.execute({ ...ME, revision: 1 }).catch((e) => e);
    expect(err).toBeInstanceOf(IncompleteInvitationError);
    expect(err.problems[0].field).toBe("cover");
    expect((await repo.byId("inv-1", "local"))?.published).toBeNull();
  });

  it("xuất bản đúng bản đang xem, không phải bản người khác vừa sửa", async () => {
    const { repo, publish, cover } = setup();
    await cover();
    await repo.create(invitationRow({ revision: 5 }));
    await expect(publish.execute({ ...ME, revision: 4 })).rejects.toThrow(StaleDraftError);
  });

  it("thiệp của đại lý khác coi như không có", async () => {
    const { deps, repo } = setup();
    await repo.create(invitationRow());
    await expect(new SaveDraft(deps).execute({ ...ME, agencyId: "khac", baseRevision: 1, templateId: "khoi-mau", content: fullContent() })).rejects.toThrow(NotFoundError);
  });
});

describe("khách mở thiệp", () => {
  const get = (deps: ReturnType<typeof setup>["deps"]) => new GetPublicInvitation(deps).execute({ slug: "thu-ha-duc-minh-ab12", agencyId: "local" });

  it("nháp chưa xuất bản thì không mở được", async () => {
    const { deps, repo } = setup();
    await repo.create(invitationRow());
    expect(await get(deps)).toBeNull();
  });
  it("site hết hạn: vẫn xem được, nhận phản hồi đến đúng 168 giờ sau lễ cuối", async () => {
    for (const [at, open] of [["2027-03-27T04:00:00Z", true], ["2027-03-27T04:00:01Z", false]] as const) {
      const { deps, repo } = setup("lapsed", at);
      await repo.create(publishedRow());
      const r = await get(deps);
      expect(r?.invitation.published.content.couple.bride.name).toBe("Thu Hà");
      expect(r?.decision.publicRespond).toBe(open);
    }
  });
});

describe("link xem thử", () => {
  it("dùng 30 ngày, luôn thấy nháp mới nhất, link mới thay link cũ", async () => {
    const { deps, repo, clock } = setup();
    await repo.create(invitationRow());
    const first = await new CreateReviewLink(deps).execute(ME);
    const open = (token: string) => new GetReviewInvitation(deps).execute({ token, agencyId: "local" });
    await new SaveDraft(deps).execute({ ...ME, baseRevision: 1, templateId: "khoi-mau", content: fullContent({ message: "Mới" }) });
    expect((await open(first.token))?.draft.message).toBe("Mới");
    const second = await new CreateReviewLink(deps).execute(ME);
    expect(await open(first.token)).toBeNull();
    clock.setTo(second.expiresAt);
    expect(await open(second.token)).toBeNull();
    expect(await open("")).toBeNull();
  });
});

describe("danh sách khách", () => {
  it("bỏ dòng trống, gộp khoảng trắng, loại tên trùng kể cả khác hoa thường", async () => {
    const { deps, repo } = setup();
    const guests = new InMemoryGuestRepository();
    await repo.create(publishedRow());
    const add = new AddGuests({ ...deps, guests });
    expect(await add.execute({ ...ME, names: ["Mai Anh", " mai  anh ", "", "Bác Hùng"] })).toEqual({ added: 2, duplicates: 1 });
    expect(await add.execute({ ...ME, names: ["MAI ANH", "Cô Lan"] })).toEqual({ added: 1, duplicates: 1 });
    expect(guests.rows.map((g) => g.name)).toEqual(["Mai Anh", "Bác Hùng", "Cô Lan"]);
    expect(new Set(guests.rows.map((g) => g.key)).size).toBe(3);
  });
});

describe("kho ảnh", () => {
  it("vượt hạn mức hoặc quá nặng thì không ghi", async () => {
    const { media, repo, store } = setup();
    await repo.create(invitationRow());
    const add = (n: number) => new AddInvitationMedia(media).execute({ ...ME, buffer: Buffer.alloc(n) });
    await add(900);
    await expect(add(200)).rejects.toThrow(QuotaExceededError);
    await expect(add(26 * 1024 * 1024)).rejects.toThrow(ValidationError);
    expect(store.assets).toHaveLength(1);
  });
  it("không xóa được ảnh đang dùng ở nháp hoặc ở bản khách đang xem", async () => {
    const { media, repo, cover, store } = setup();
    await cover();
    await repo.create({ ...publishedRow(), draft: fullContent({ photos: [] }) });
    const rm = () => new RemoveInvitationMedia(media).execute({ ...ME, assetId: "bia" });
    await expect(rm()).rejects.toThrow(MediaInUseError);
    expect(store.assets).toHaveLength(1);
  });
  it("dọn ảnh bỏ đi sau một ngày, giữ ảnh đang dùng", async () => {
    const { media, repo, cover, store } = setup();
    await cover();
    await store.put({ id: "thua", agencyId: "local", invitationId: "inv-1", buffer: Buffer.alloc(1) });
    await repo.create(publishedRow());
    expect(await new CleanUnusedMedia(media).execute(ME)).toBe(1);
    expect(store.assets.map((a) => a.id)).toEqual(["bia"]);
  });
});
