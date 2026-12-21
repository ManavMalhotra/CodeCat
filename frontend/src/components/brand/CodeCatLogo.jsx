import Image from "next/image";
import logo from "@/assets/images/code_cat_logo.png";

export function CodeCatLogo({ size = 40, inverted = false, className = "" }) {
  return (
    <Image
      src={logo}
      alt="CodeCat"
      style={{ height: size, width: "auto" }}
      priority
      className={`mx-auto max-w-full ${inverted ? "brightness-0 invert" : ""} ${className}`}
    />
  );
}
