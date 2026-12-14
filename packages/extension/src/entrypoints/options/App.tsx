import { Component, createSignal, onMount, Show } from 'solid-js';
import { Box, Container, FormControlLabel, Switch, Typography } from '@eywaria-libs/ui-library';
import { accountPageOf } from '@eywaria-libs/ui-integrations/account';
import { AccountPagesRoute } from '@eywaria-libs/ui-integrations/account-menu';
import { eywariaTplExtCoreAPI } from '@eywaria-tpl-ext/core';
import { AccountEntry, type OptionsLocation } from '../../account/index.js';

export const OptionsApp: Component<{ readonly location: OptionsLocation }> = (props) => {
  const location = props.location;
  const [enabled, setEnabled] = createSignal(true);

  onMount(() => {
    eywariaTplExtCoreAPI.setRuntime('options');
    void eywariaTplExtCoreAPI.isEnabled().then(setEnabled);
  });

  const toggleEnabled = async () => {
    const next = !enabled();
    setEnabled(next);
    await eywariaTplExtCoreAPI.setEnabled(next);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h4" gutterBottom>
          Extension Options
        </Typography>
        <AccountEntry onNavigate={location.navigate} />
      </Box>

      {/* The account pages (sign-in, register, profile, ...) replace the settings while the address names one. */}
      <Show
        when={accountPageOf(location.pathname()) !== undefined}
        fallback={
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={<Switch checked={enabled()} onChange={toggleEnabled} />}
              label="Enable extension"
            />
          </Box>
        }
      >
        <AccountPagesRoute />
      </Show>
    </Container>
  );
};
