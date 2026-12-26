import Image from "next/image";
import * as React from "react";
import { memo } from "react";
import MusubiLogo from "@/assets/musubi.svg";

type Props = {
  size?: number;
  className?: string;
};
function NetBirdIcon({ size = 16, className }: Props) {
  return (
    <Image
      src={MusubiLogo}
      alt={"Musubi Icon"}
      width={size}
      className={className}
    />
  );
}

export default memo(NetBirdIcon);
