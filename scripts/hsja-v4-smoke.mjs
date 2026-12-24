import assert from "node:assert/strict";
import {canReviewApplication,applicationStatuses} from "../lib/application-workflow.ts";
for (const end of ["APPROVED","REJECTED","CANCELLED"]) for(const next of applicationStatuses) assert.equal(canReviewApplication(end,next),false);
assert.equal(canReviewApplication("PENDING","APPROVED"),false);
assert.equal(canReviewApplication("PENDING","UNDER_REVIEW"),true);
assert.equal(canReviewApplication("UNDER_REVIEW","APPROVED"),true);
assert.equal(canReviewApplication("UNDER_REVIEW","REJECTED"),true);
assert.equal(canReviewApplication("UNKNOWN","APPROVED"),false);
console.log("20 application lifecycle assertions passed");
