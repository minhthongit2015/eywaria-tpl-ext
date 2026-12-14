import { accountPagePath } from '@eywaria-libs/ui-integrations/account';
import { AccountSwitcherMenu } from '@eywaria-libs/ui-integrations/account-menu';
import { Button } from '@eywaria-libs/ui-library';
import { SessionPhase, useBrowserAccounts, useSessionPhase } from '@eywaria/eywaria-client-solidjs';
import { Show, type JSX } from 'solid-js';

/**
 * The account affordance of an extension page. Someone with an account in this browser gets the account
 * menu (the accounts, Switch, Add account, Profile, Sign out, Sign out of all accounts); a visitor with
 * none gets a Sign in button. Neither is ever a wall: the extension works with no account and no
 * server, so the entry is a button and the page stays usable either way.
 *
 * `onNavigate` moves to an account page. The options page shows it in place; the popup, which is too
 * small for a form and closes when it loses focus, opens it in the options page instead. It is also
 * the menu's `openAddress` (where Add account lands after the switch): the default pushes the path to
 * the page's history, which neither page can draw (the options page keeps its path in the fragment, the
 * popup has no account pages). It closes over no router, so the switch that re-keys the tree cannot
 * leave it stale.
 *
 * `useSessionPhase` is what keeps the entry honest when a session ends (it expired, was revoked, or was
 * signed out in another context): the menu then offers the sign-in on that account instead of a stale
 * profile.
 */
export function AccountEntry(props: { readonly onNavigate: (href: string) => void }): JSX.Element {
  const accounts = useBrowserAccounts();
  const phase = useSessionPhase();
  const known = () => accounts.accounts().length > 0 || phase() === SessionPhase.SIGNED_IN;
  const signIn = () => props.onNavigate(accounts.href(accountPagePath('sign-in')));
  return (
    <Show
      when={known()}
      fallback={
        <Button size="sm" variant="text" onClick={signIn}>
          Sign in
        </Button>
      }
    >
      <AccountSwitcherMenu onNavigate={props.onNavigate} openAddress={props.onNavigate} />
    </Show>
  );
}
