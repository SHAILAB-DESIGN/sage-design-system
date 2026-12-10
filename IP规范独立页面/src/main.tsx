import React from 'react';
import ReactDOM from 'react-dom/client';
import '@inkstone/ui/tokens.css';
import '@inkstone/ui/base.css';
import '@inkstone/ui/scrollbar.css';
import './sage-layout-tokens.css';
import './standalone.css';
import IpUsageView from './IpUsageView';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode><main className="standalone"><header><h1>IP 品牌规范</h1><p>认识书生形象，查阅产品与运营应用规则。</p></header><IpUsageView /></main></React.StrictMode>,
);
