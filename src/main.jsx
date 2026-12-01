import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';
import Student from './Student.jsx';

const sala = new URLSearchParams(location.search).get('sala');
createRoot(document.getElementById('root')).render(sala !== null ? <Student code={sala} /> : <App />);
