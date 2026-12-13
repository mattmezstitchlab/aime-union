import {Link,type LinkProps} from 'react-router-dom';
import {openPortal} from '../lib/toolPortal';
export default function ToolPortalLink({to,onClick,...props}:LinkProps){return <Link {...props} to={to} onClick={e=>{onClick?.(e);if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||props.target==='_blank'||typeof to!=='string')return;if(openPortal(to))e.preventDefault()}}/>}
