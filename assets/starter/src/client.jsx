import React from 'react';
import {hydrateRoot,createRoot} from 'react-dom/client';
import {App} from './App.jsx';
import './style.css';
const root=document.getElementById('root');
const page=<App path={root.dataset.route||location.pathname}/>;
root.hasChildNodes()&&root.textContent.trim()?hydrateRoot(root,page):createRoot(root).render(page);
