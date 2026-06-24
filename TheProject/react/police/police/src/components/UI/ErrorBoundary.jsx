import React from 'react';

export class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  
  render() {
    if (this.state.hasError) return (
      <div style={{ color: '#ff4d4d', padding: '20px', textAlign: 'center' }}>
        <h3>מערכת השליטה נתקלה בשגיאה.</h3>
        <button onClick={() => window.location.reload()}>אתחול מרכז פיקוד</button>
      </div>
    );
    return this.props.children;
  }
}