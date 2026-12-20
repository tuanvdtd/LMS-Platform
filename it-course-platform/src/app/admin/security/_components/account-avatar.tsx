'use client';

import { AvatarField } from '@/components/shared/avatar-field';
import { SettingsRow } from '@/components/shared/settings-row';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { authClient } from '@/lib/auth-client';
import { initials } from '@/lib/initials';

export function AccountAvatar() {
  const user = authClient.useSession().data?.user;
  if (!user) return null;
  return (
    <SettingsRow title="Ảnh hồ sơ" hint="Ảnh đại diện của bạn trên Aolumi.">
      <AvatarField
        hasImage={!!user.image}
        preview={
          <Avatar className="size-20">
            {user.image && <AvatarImage src={user.image} alt="Ảnh hồ sơ" />}
            <AvatarFallback className="text-2xl font-extrabold">{initials(user.name)}</AvatarFallback>
          </Avatar>
        }
      />
    </SettingsRow>
  );
}
