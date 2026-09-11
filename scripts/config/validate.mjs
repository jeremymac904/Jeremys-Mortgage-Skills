import {readFileSync} from 'node:fs';
import {validateSite,configDigest} from './config.mjs';
const [file,stage='build',releaseFile]=process.argv.slice(2);
if(!file){console.error('Usage: node validate.mjs site.json [build|preview|production] [release.json]');process.exitCode=2;}
else try{const config=JSON.parse(readFileSync(file,'utf8'));const release=releaseFile?JSON.parse(readFileSync(releaseFile,'utf8')):undefined;const result=validateSite(config,{stage,release});console.log(JSON.stringify({...result,configDigest:configDigest(config)},null,2));process.exitCode=result.ok?0:1;}catch{console.error('Unable to parse configuration or release file. No values were logged.');process.exitCode=2;}
