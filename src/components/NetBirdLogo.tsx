import { cn } from "@utils/helpers";
import Image from "next/image";
import * as React from "react";
import MusubiLogoMark from "@/assets/musubi.svg";
import MusubiLogoFull from "@/assets/musubi-full.svg";
import MusubiLogoFullLight from "@/assets/musubi-full-light.svg";

type Props = {
  size?: "default" | "large";
  mobile?: boolean;
};

const sizes = {
  default: {
    desktop: 20,
    mobile: 30,
  },
  large: {
    desktop: 24,
    mobile: 40,
  },
};

export const NetBirdLogo = ({ size = "default", mobile = true }: Props) => {
  return (
    <>
      {/* Full wordmark - hidden on mobile screens when `mobile` is set.
          Inner images toggle by theme: dark-text variant in light mode,
          light-text variant in dark mode. */}
      <span className={cn("relative", mobile && "hidden md:block")}>
        <Image
          src={MusubiLogoFullLight}
          height={sizes[size].desktop}
          alt={"Musubi Logo"}
          className={"block dark:hidden"}
        />
        <Image
          src={MusubiLogoFull}
          height={sizes[size].desktop}
          alt={"Musubi Logo"}
          className={"hidden dark:block"}
        />
      </span>
      {mobile && (
        <Image
          src={MusubiLogoMark}
          width={sizes[size].mobile}
          alt={"Musubi Logo"}
          className={cn("md:hidden ml-4")}
        />
      )}
    </>
  );
};
