// @ts-nocheck
import { WorkflowEntrypoint } from "cloudflare:workers";

export class CI extends WorkflowEntrypoint {
	async run(event: any, step: any) {
		const { checkout } = event.payload;
		const t0 = Date.now();
		const res = await step.runner("verify", {"retries":{"limit":0,"delay":"1 second"}}, {
			command: "cd repo && node -e 'const fs=require(\"fs\"),cp=require(\"child_process\"),p=require(\"path\");let files=0,jsonOk=0,jsOk=0;function walk(d){  for(const e of fs.readdirSync(d,{withFileTypes:true})){    if(e.name===\"node_modules\"||e.name===\".git\") continue;    const f=p.join(d,e.name);    if(e.isDirectory()) walk(f);    else{      files++;      if(e.name.endsWith(\".json\")&&!/^tsconfig.*\\.json$/i.test(e.name)){ JSON.parse(fs.readFileSync(f,\"utf8\")); jsonOk++; }      else if(/\\.(m|c)?js$/.test(e.name)){ cp.execFileSync(process.execPath,[\"--check\",f]); jsOk++; }    }  }}walk(\".\");console.log(\"verified files:\",files,\"json:\",jsonOk,\"js:\",jsOk);if(files===0) process.exit(1);'",
			inputs: [checkout],
			instanceSize: "lite",
			cache: true,
		});
		const durationMs = Date.now() - t0;
		const passed = res.exitCode === 0;
		return {
			passed,
			steps: [
				{
					name: "verify",
					passed,
					exitCode: res.exitCode,
					cached: res.cached === true,
					durationMs,
					logs: res.logs?.data ?? "",
				},
			],
			logs: passed ? "" : res.logs?.data ?? "",
		};
	}
}
