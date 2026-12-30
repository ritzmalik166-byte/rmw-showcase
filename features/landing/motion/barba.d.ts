// Barba ships without types. These cover only what the site uses.
declare module "@barba/core" {
  type Page = { container: HTMLElement; url: { href?: string } };
  type Data = { current: Page; next: Page };
  type Transition = {
    name?: string;
    once?: (data: Data) => Promise<unknown>;
    leave?: (data: Data) => Promise<unknown>;
    enter?: (data: Data) => Promise<unknown>;
  };
  const barba: {
    init(options: {
      transitions?: Transition[];
      prefetchIgnore?: boolean;
      preventRunning?: boolean;
      prevent?: (link: { el: HTMLElement; href: string }) => boolean;
    }): void;
    url: { parse(href: string): Record<string, unknown> };
    cache: { set(href: string, request: Promise<unknown>, action: string, status: string): void };
  };
  export default barba;
}
