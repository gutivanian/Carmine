import { mount } from 'svelte';
import './styles/tokens.css';
import './styles/base.css';
import App from './App.svelte';

// The type checks read font downloads from Resource Timing; the default 250-entry buffer
// fills up quickly once the font picker has loaded a few hundred name previews.
performance.setResourceTimingBufferSize?.(5000);

mount(App, { target: document.getElementById('app')! });
