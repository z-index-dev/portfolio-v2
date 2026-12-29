import { useRouter } from "next/router";
import Link, { LinkProps } from "next/link";
import React, { ReactElement, Children } from "react";

type ActiveLinkProps = LinkProps & {
  children: ReactElement<{ className?: string }>;
  activeClassName: string;
};

export const ActiveLink = ({
  children,
  activeClassName,
  ...props
}: ActiveLinkProps) => {
  const { asPath, isReady } = useRouter();

  const child = Children.only(children);
  const childClassName = child.props.className || "";

  let className = childClassName;
  // Only compare once the router fields are updated client-side
  if (isReady) {
    // Dynamic route will be matched via props.as
    // Static route will be matched via props.href
    const linkPathname = new URL(
      (props.as || props.href) as string,
      location.href
    ).pathname;

    // Using URL().pathname to get rid of query and hash
    const activePathname = new URL(asPath, location.href).pathname;

    if (linkPathname === activePathname) {
      className = `${childClassName} ${activeClassName}`.trim();
    }
  }

  return (
    <Link {...props} legacyBehavior>
      {React.cloneElement(child, {
        className: className || undefined,
      })}
    </Link>
  );
};
