import React from 'react';
import ReactDOM from 'react-dom/client';
import { Widget } from './widget';

export interface SDKOptions {
  apiBaseUrl?: string;
  position?: 'bottom-right' | 'bottom-left';
  [key: string]: unknown;
}

declare global {
  interface Window {
    WuJingSDK: {
      init: (options?: SDKOptions) => void;
      destroy: () => void;
    };
  }
}

let root: ReactDOM.Root | null = null;
let currentContainer: HTMLDivElement | null = null;

function init(options: SDKOptions = {}) {
  if (root) {
    destroy();
  }

  currentContainer = document.createElement('div');
  currentContainer.id = 'wujing-sdk-root';
  document.body.appendChild(currentContainer);

  root = ReactDOM.createRoot(currentContainer);
  root.render(
    <React.StrictMode>
      <Widget {...options} />
    </React.StrictMode>
  );
}

function destroy() {
  if (currentContainer && root) {
    root.unmount();
    root = null;
    currentContainer.remove();
    currentContainer = null;
  }
}

window.WuJingSDK = {
  init: init,
  destroy: destroy,
};

export { init, destroy };
