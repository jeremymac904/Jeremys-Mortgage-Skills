import previewBinding from './.generated/preview-context.json' with {type:'json'};
import site from '../../site.config.json' with {type:'json'};
import {createLeadHandler} from '../../lib/runtime/runtime.mjs';
import {createNetlifyAdapter} from '../../lib/runtime/netlify.mjs';
export default createNetlifyAdapter(site,createLeadHandler,{previewBinding});
export const config={path:'/api/inquiry'};
