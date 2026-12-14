import { Component, createSignal, onMount } from 'solid-js';
import { Box, Button, Chip, FormControlLabel, Switch, Typography } from '@eywaria-libs/ui-library';
import { eywariaTplExtCoreAPI, sendMessage } from '@eywaria-tpl-ext/core';
import { AccountEntry, openAccountPage } from '../../account/index.js';

export const PopupApp: Component = () => {
  const [enabled, setEnabled] = createSignal(true);
  const [count, setCount] = createSignal(0);
  const [activeTabTitle, setActiveTabTitle] = createSignal<string | undefined>();

  onMount(() => {
    eywariaTplExtCoreAPI.setRuntime('popup');
    void eywariaTplExtCoreAPI.isEnabled().then(setEnabled);
    void eywariaTplExtCoreAPI.getCount().then(setCount);
    // Round trip to the background script to read info about the active tab
    void sendMessage('get-active-tab').then((info) => setActiveTabTitle(info.title));
  });

  const toggleEnabled = async () => {
    const next = !enabled();
    setEnabled(next);
    await eywariaTplExtCoreAPI.setEnabled(next);
  };

  const increment = async () => {
    setCount(await eywariaTplExtCoreAPI.increment());
  };

  return (
    <Box sx={{ p: 2, minWidth: 240 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" gutterBottom>
          Browser Extension
        </Typography>
        {/*
          The status pill is `Chip` directly. A local `StatusBadge` that only
          picked the label and colour was a second owner of a generic control —
          the mapping is two ternaries and belongs at the call site.
        */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            label={enabled() ? 'Active' : 'Inactive'}
            color={enabled() ? 'success' : 'default'}
            size="sm"
          />
          {/* A popup is too small for a form: the account pages open in the options page. */}
          <AccountEntry onNavigate={openAccountPage} />
        </Box>
      </Box>

      <FormControlLabel
        control={<Switch checked={enabled()} onChange={toggleEnabled} />}
        label="Enable extension"
      />

      <Box sx={{ mt: 2 }}>
        <Typography variant="body2">Click count: {count()}</Typography>
        <Button variant="contained" onClick={increment} sx={{ mt: 1 }}>
          Click me
        </Button>
      </Box>

      <Box sx={{ mt: 2 }}>
        <Typography variant="body2">Active tab: {activeTabTitle() ?? 'Loading…'}</Typography>
      </Box>
    </Box>
  );
};
