/** Where the options page is, and the one way to move it. */
export interface OptionsLocation {
  /** The path in the page's fragment, `/` when there is none. */
  readonly pathname: () => string;
  /** Moves to `href` (a path with its query, as the account kit builds them) without leaving the page. */
  readonly navigate: (href: string) => void;
}
