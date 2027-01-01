import { expect, test } from "@playwright/test";

const viewports=[{name:"320px",width:320,height:568},{name:"375px",width:375,height:812},{name:"tablet",width:768,height:1024},{name:"desktop",width:1440,height:900}];

async function noHorizontalOverflow(page: import("@playwright/test").Page, label:string) {
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));
  expect(dimensions.content, label).toBeLessThanOrEqual(dimensions.viewport+1);
}

test("career application page renders at mobile and desktop widths",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/career/apply");
  await expect(page.locator("body")).not.toBeEmpty();
  for(const viewport of viewports){await page.setViewportSize({width:viewport.width,height:viewport.height});await noHorizontalOverflow(page,`horizontal overflow at ${viewport.name}`);}
  expect(errors).toEqual([]);
});

test("application status page renders without client exceptions",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/application-status");
  await expect(page.locator("body")).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test("admin applications are not exposed to an unauthenticated visitor",async({page})=>{
  await page.goto("/admin/applications");
  await expect(page).toHaveURL(/\/auth\/admin|\/auth\/sign-in|\/unauthorized/);
  await expect(page.getByText("Total applications")).toHaveCount(0);
});
