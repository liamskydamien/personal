import Image from "next/image";

const SRC = "/images/profile/Liam.webp";

const SIZE = { lg: 80, sm: 40, xs: 28 } as const;

export function ProfileAvatar({
  size = "lg",
  priority = false,
}: {
  size?: keyof typeof SIZE;
  priority?: boolean;
}) {
  const px = SIZE[size];
  const className = size === "lg" ? "lp-avatar" : `lp-avatar lp-avatar-${size}`;

  return (
    <span className={className}>
      <Image
        src={SRC}
        alt=""
        fill
        sizes={`${px}px`}
        priority={priority}
      />
    </span>
  );
}
