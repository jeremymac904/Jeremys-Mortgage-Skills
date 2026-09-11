import previewBinding from './.generated/preview-context.json' with {type:'json'};
import site from '../../site.config.json' with {type:'json'};
import {createAIHandler} from '../../lib/runtime/runtime.mjs';
import {createNetlifyAdapter} from '../../lib/runtime/netlify.mjs';
export default createNetlifyAdapter(site,createAIHandler,{previewBinding});
export const config={path:'/api/assistant'};
