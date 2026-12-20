import { randomUUID } from 'node:crypto';
import { FakeStorage } from '../../test/fake-storage.js';
import { png } from '../../test/fixtures/files.js';
import { AvatarService } from './avatar.service.js';

const ME = randomUUID();
const key = (owner = ME) => `avatars/${owner}/${randomUUID()}.png`;

function setup(image: string | null = null, status: string | null = null) {
  const storage = new FakeStorage();
  const user = { image };
  const prisma = {
    user: { findUniqueOrThrow: () => Promise.resolve({ ...user }) },
    instructorApplication: { findUnique: () => Promise.resolve(status && { status }) },
  };
  const updateUser = vi.fn((_id: string, data: { image: string }) => Promise.resolve(Object.assign(user, data)));
  const auth = { $context: Promise.resolve({ internalAdapter: { updateUser } }) };
  const service = new AvatarService(prisma as never, storage as never, auth as never);
  return { service, storage, updateUser, user };
}

describe('AvatarService', () => {
  it('lưu ảnh mới, xoá ảnh cũ do mình tải', async () => {
    const { service, storage, user } = setup();
    const [first, second] = [key(), key()];
    storage.put('public', first, png(300, 300));
    storage.put('public', second, png(300, 300));
    await service.save(ME, first);
    expect(await service.save(ME, second)).toEqual({ image: `${FakeStorage.PUBLIC}/${second}` });
    expect(user.image).toBe(`${FakeStorage.PUBLIC}/${second}`);
    expect([storage.has('public', first), storage.has('public', second)]).toEqual([false, true]);
  });

  it('ảnh cũ từ Google thì thay được', async () => {
    const { service, storage, user } = setup('https://lh3.googleusercontent.com/a/x');
    const k = key();
    storage.put('public', k, png(300, 300));
    await service.save(ME, k);
    expect(user.image).toBe(`${FakeStorage.PUBLIC}/${k}`);
  });

  it('key của người khác → từ chối, không xoá ảnh của họ', async () => {
    const { service, storage, updateUser } = setup();
    const foreign = key(randomUUID());
    storage.put('public', foreign, png(300, 300));
    await expect(service.save(ME, foreign)).rejects.toThrow();
    expect(storage.has('public', foreign)).toBe(true);
    expect(updateUser).not.toHaveBeenCalled();
  });

  it.each([
    ['ảnh quá nhỏ', 100, null, 'Dữ liệu không hợp lệ'],
    ['đơn cao cấp đang chờ duyệt', 300, 'pending', 'chờ duyệt'],
  ])('%s → từ chối, dọn file vừa tải, giữ ảnh cũ', async (_name, size, status, message) => {
    const { service, storage, updateUser } = setup(null, status);
    const k = key();
    storage.put('public', k, png(size, size));
    await expect(service.save(ME, k)).rejects.toThrow(message);
    expect(storage.has('public', k)).toBe(false);
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('chưa có đơn, đơn nháp, đã duyệt hoặc bị từ chối đều đổi được', async () => {
    for (const status of [null, 'draft', 'approved', 'rejected']) {
      await expect(setup(null, status).service.assertNotUnderReview(ME)).resolves.toBeUndefined();
    }
  });
});
