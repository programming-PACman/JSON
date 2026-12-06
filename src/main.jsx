import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './App.css';
import { AuthProvider } from 'react-oidc-context';

const oidcConfig = {
  authority: 'http://localhost:8080/realms/idstu',
  client_id: 'my-react-app',
  redirect_uri: window.location.origin,
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><AuthProvider {...oidcConfig}><App /></AuthProvider></React.StrictMode>
);
