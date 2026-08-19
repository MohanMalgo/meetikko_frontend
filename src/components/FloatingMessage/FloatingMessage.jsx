import { forwardRef } from 'react';
import './FloatingMessage.css';

/**
 * A message as an object in space. The outer node is positioned by the camera
 * (JS writes the 3D transform); the inner node carries its own idle float so the
 * two motions compose instead of fighting.
 */
export const FloatingMessage = forwardRef(function FloatingMessage({ message }, ref) {
  return (
    <div
      className="msg"
      ref={ref}
      data-side={message.side}
      data-hero={message.hero ? 'true' : 'false'}
      aria-hidden="true"
    >
      <div className="msg__float" style={{ animationDelay: `${message.id * -1.7}s` }}>
        <span className="msg__stage">{message.stage}</span>
        <p className="msg__body">
          {message.typing ? (
            <span className="msg__typing">
              <i />
              <i />
              <i />
            </span>
          ) : (
            message.text
          )}
        </p>
        <span className="msg__tail" />
      </div>
    </div>
  );
});
