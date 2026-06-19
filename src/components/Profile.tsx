import type { ProfileConfig } from "@/lib/types";

export function Profile({ profile }: { profile: ProfileConfig }) {
  if (!profile?.name) return null;

  return (
    <header className="mako-profile">
      {profile.avatar ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          className="mako-avatar"
          src={profile.avatar}
          alt=""
          width={96}
          height={96}
          decoding="async"
        />
      ) : null}

      {profile.tagline ? <p className="mako-profile__tagline">{profile.tagline}</p> : null}
      <h1 className="mako-profile__name">{profile.name}</h1>
      {profile.bio ? <p className="mako-profile__bio">{profile.bio}</p> : null}
    </header>
  );
}
