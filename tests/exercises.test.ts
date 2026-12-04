import { describe, it, expect } from "vitest";
import { EXERCISES } from "@/content/exercises";
import { TOPIC_MAP } from "@/content/curriculum";

/** Reference solutions — used only to verify that every exercise's tests are correct. */
const SOLUTIONS: Record<string, string> = {
  "ex-counter": `function makeCounter(s=0){let c=s;return{inc:()=>++c,dec:()=>--c,value:()=>c}}`,
  "ex-once": `function once(fn){let done=false,r;return(...a)=>{if(!done){done=true;r=fn(...a)}return r}}`,
  "ex-memoize": `function memoize(fn){const m=new Map();return(...a)=>{const k=JSON.stringify(a);if(!m.has(k))m.set(k,fn(...a));return m.get(k)}}`,
  "ex-bind-polyfill": `function myBind(fn,t,...p){return(...a)=>fn.apply(t,[...p,...a])}`,
  "ex-group-by": `function groupBy(arr,f){return arr.reduce((acc,x)=>{(acc[f(x)]??=[]).push(x);return acc},{})}`,
  "ex-flatten": `function flatten(arr,d=Infinity){return arr.reduce((a,x)=>Array.isArray(x)&&d>0?a.concat(flatten(x,d-1)):a.concat([x]),[])}`,
  "ex-chunk": `function chunk(a,s){const r=[];for(let i=0;i<a.length;i+=s)r.push(a.slice(i,i+s));return r}`,
  "ex-my-reduce": `function myReduce(arr,fn,init){let i=0,acc;if(arguments.length<3){if(!arr.length)throw new TypeError('empty');acc=arr[0];i=1}else acc=init;for(;i<arr.length;i++)acc=fn(acc,arr[i],i,arr);return acc}`,
  "ex-unique": `function unique(a){return [...new Set(a)]}`,
  "ex-deep-clone": `function deepClone(v,seen=new Map()){if(v===null||typeof v!=='object')return v;if(v instanceof Date)return new Date(v.getTime());if(seen.has(v))return seen.get(v);const c=Array.isArray(v)?[]:{};seen.set(v,c);for(const k of Object.keys(v))c[k]=deepClone(v[k],seen);return c}`,
  "ex-promise-all": `function promiseAll(items){return new Promise((res,rej)=>{const out=[];let n=0;if(!items.length)return res([]);items.forEach((p,i)=>Promise.resolve(p).then(v=>{out[i]=v;if(++n===items.length)res(out)},rej))})}`,
  "ex-promise-pool": `async function runPool(tasks,limit){const out=[];let i=0;async function w(){while(i<tasks.length){const j=i++;out[j]=await tasks[j]()}}await Promise.all(Array.from({length:Math.min(limit,tasks.length)},w));return out}`,
  "ex-retry": `async function retry(fn,retries=3,base=10){let last;for(let a=0;a<=retries;a++){try{return await fn()}catch(e){last=e;if(a<retries)await __sleep(base*2**a)}}throw last}`,
  "ex-range-generator": `function* range(s,e,st=1){for(let i=s;i<e;i+=st)yield i}`,
  "ex-debounce": `function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}}`,
  "ex-throttle": `function throttle(fn,ms){let last=-Infinity;return(...a)=>{const n=Date.now();if(n-last>=ms){last=n;fn(...a)}}}`,
  "ex-event-emitter": `class EventEmitter{constructor(){this.m=new Map()}on(e,f){(this.m.get(e)??this.m.set(e,new Set()).get(e)).add(f);return this}off(e,f){this.m.get(e)?.delete(f);return this}once(e,f){const w=(...a)=>{this.off(e,w);f(...a)};return this.on(e,w)}emit(e,...a){const s=this.m.get(e);if(!s||!s.size)return false;[...s].forEach(f=>f(...a));return true}}`,
  "ex-reverse-string": `function reverseWords(s){return s.trim().split(/\\s+/).reverse().join(' ')}`,
  "ex-palindrome": `function isPalindrome(s){const t=s.toLowerCase().replace(/[^a-z0-9]/g,'');return t===[...t].reverse().join('')}`,
  "ex-anagram": `function isAnagram(s,t){return s.length===t.length&&[...s].sort().join('')===[...t].sort().join('')}`,
  "ex-max-subarray": `function maxSubArray(n){let c=n[0],b=n[0];for(let i=1;i<n.length;i++){c=Math.max(n[i],c+n[i]);b=Math.max(b,c)}return b}`,
  "ex-rotate-array": `function rotate(n,k){if(!n.length)return[];k%=n.length;return [...n.slice(n.length-k),...n.slice(0,n.length-k)]}`,
  "ex-move-zeroes": `function moveZeroes(n){let w=0;for(const x of n)if(x!==0)n[w++]=x;while(w<n.length)n[w++]=0;return n}`,
  "ex-two-sum": `function twoSum(n,t){const m=new Map();for(let i=0;i<n.length;i++){if(m.has(t-n[i]))return[m.get(t-n[i]),i];m.set(n[i],i)}}`,
  "ex-first-unique": `function firstUniqChar(s){const c={};for(const x of s)c[x]=(c[x]||0)+1;for(let i=0;i<s.length;i++)if(c[s[i]]===1)return i;return -1}`,
  "ex-group-anagrams": `function groupAnagrams(w){const m=new Map();for(const x of w){const k=[...x].sort().join('');(m.get(k)??m.set(k,[]).get(k)).push(x)}return [...m.values()]}`,
  "ex-longest-consecutive": `function longestConsecutive(n){const s=new Set(n);let b=0;for(const x of s)if(!s.has(x-1)){let y=x;while(s.has(y+1))y++;b=Math.max(b,y-x+1)}return b}`,
  "ex-two-sum-sorted": `function twoSumSorted(n,t){let l=0,r=n.length-1;while(l<r){const s=n[l]+n[r];if(s===t)return[l+1,r+1];s<t?l++:r--}}`,
  "ex-remove-duplicates": `function removeDuplicates(n){if(!n.length)return 0;let k=1;for(let i=1;i<n.length;i++)if(n[i]!==n[k-1])n[k++]=n[i];return k}`,
  "ex-container-water": `function maxArea(h){let l=0,r=h.length-1,b=0;while(l<r){b=Math.max(b,Math.min(h[l],h[r])*(r-l));h[l]<h[r]?l++:r--}return b}`,
  "ex-longest-unique-substring": `function lengthOfLongestSubstring(s){const m=new Map();let st=0,b=0;for(let i=0;i<s.length;i++){if(m.has(s[i])&&m.get(s[i])>=st)st=m.get(s[i])+1;m.set(s[i],i);b=Math.max(b,i-st+1)}return b}`,
  "ex-max-sum-k": `function maxSumK(n,k){let s=0;for(let i=0;i<k;i++)s+=n[i];let b=s;for(let i=k;i<n.length;i++){s+=n[i]-n[i-k];b=Math.max(b,s)}return b}`,
  "ex-min-subarray-len": `function minSubArrayLen(t,n){let l=0,s=0,b=Infinity;for(let r=0;r<n.length;r++){s+=n[r];while(s>=t){b=Math.min(b,r-l+1);s-=n[l++]}}return b===Infinity?0:b}`,
  "ex-valid-parentheses": `function isValid(s){const st=[],m={')':'(',']':'[','}':'{'};for(const c of s){if('([{'.includes(c))st.push(c);else if(st.pop()!==m[c])return false}return !st.length}`,
  "ex-min-stack": `class MinStack{constructor(){this.s=[];this.m=[]}push(x){this.s.push(x);this.m.push(this.m.length?Math.min(x,this.m.at(-1)):x)}pop(){this.s.pop();this.m.pop()}top(){return this.s.at(-1)}getMin(){return this.m.at(-1)}}`,
  "ex-daily-temperatures": `function dailyTemperatures(t){const r=t.map(()=>0),st=[];t.forEach((x,i)=>{while(st.length&&t[st.at(-1)]<x){const j=st.pop();r[j]=i-j}st.push(i)});return r}`,
  "ex-fibonacci-memo": `function fib(n,m=new Map()){if(n<2)return n;if(m.has(n))return m.get(n);const v=fib(n-1,m)+fib(n-2,m);m.set(n,v);return v}`,
  "ex-power-set": `function subsets(n){const r=[[]];for(const x of n){const l=r.length;for(let i=0;i<l;i++)r.push([...r[i],x])}return r}`,
  "ex-permutations": `function permute(n){if(n.length<=1)return[n.slice()];return n.flatMap((x,i)=>permute([...n.slice(0,i),...n.slice(i+1)]).map(p=>[x,...p]))}`,
  "ex-merge-sort": `function mergeSort(a){if(a.length<2)return a.slice();const m=a.length>>1,l=mergeSort(a.slice(0,m)),r=mergeSort(a.slice(m)),o=[];let i=0,j=0;while(i<l.length&&j<r.length)o.push(l[i]<=r[j]?l[i++]:r[j++]);return o.concat(l.slice(i),r.slice(j))}`,
  "ex-merge-intervals": `function merge(iv){const s=[...iv].sort((a,b)=>a[0]-b[0]),o=[];for(const x of s){if(o.length&&x[0]<=o.at(-1)[1])o.at(-1)[1]=Math.max(o.at(-1)[1],x[1]);else o.push([...x])}return o}`,
  "ex-kth-largest": `function findKthLargest(n,k){return [...n].sort((a,b)=>b-a)[k-1]}`,
  "ex-binary-search": `function search(n,t){let l=0,h=n.length-1;while(l<=h){const m=(l+h)>>1;if(n[m]===t)return m;n[m]<t?l=m+1:h=m-1}return -1}`,
  "ex-search-rotated": `function searchRotated(n,t){let l=0,h=n.length-1;while(l<=h){const m=(l+h)>>1;if(n[m]===t)return m;if(n[l]<=n[m]){if(t>=n[l]&&t<n[m])h=m-1;else l=m+1}else{if(t>n[m]&&t<=n[h])l=m+1;else h=m-1}}return -1}`,
  "ex-first-bad-version": `function firstBad(n,isBad){let l=1,h=n;while(l<h){const m=l+((h-l)>>1);isBad(m)?h=m:l=m+1}return l}`,
  "ex-tree-depth": `function maxDepth(r){return r?1+Math.max(maxDepth(r.left),maxDepth(r.right)):0}`,
  "ex-level-order": `function levelOrder(r){if(!r)return[];const o=[],q=[r];while(q.length){const n=q.length,l=[];for(let i=0;i<n;i++){const x=q.shift();l.push(x.val);x.left&&q.push(x.left);x.right&&q.push(x.right)}o.push(l)}return o}`,
  "ex-validate-bst": `function isValidBST(r,lo=-Infinity,hi=Infinity){if(!r)return true;if(r.val<=lo||r.val>=hi)return false;return isValidBST(r.left,lo,r.val)&&isValidBST(r.right,r.val,hi)}`,
  "ex-num-islands": `function numIslands(g){let c=0;const R=g.length,C=g[0].length,v=g.map(r=>r.slice());const d=(i,j)=>{if(i<0||j<0||i>=R||j>=C||v[i][j]!=='1')return;v[i][j]='0';d(i+1,j);d(i-1,j);d(i,j+1);d(i,j-1)};for(let i=0;i<R;i++)for(let j=0;j<C;j++)if(v[i][j]==='1'){c++;d(i,j)}return c}`,
  "ex-has-path": `function validPath(n,e,s,d){const a=Array.from({length:n},()=>[]);for(const[u,v]of e){a[u].push(v);a[v].push(u)}const seen=new Set([s]),q=[s];while(q.length){const x=q.shift();if(x===d)return true;for(const y of a[x])if(!seen.has(y)){seen.add(y);q.push(y)}}return false}`,
  "ex-course-schedule": `function canFinish(n,p){const ind=Array(n).fill(0),a=Array.from({length:n},()=>[]);for(const[x,y]of p){a[y].push(x);ind[x]++}const q=[];ind.forEach((d,i)=>d||q.push(i));let c=0;while(q.length){const x=q.shift();c++;for(const y of a[x])if(--ind[y]===0)q.push(y)}return c===n}`,
  "ex-lru-cache": `class LRUCache{constructor(c){this.c=c;this.m=new Map()}get(k){if(!this.m.has(k))return -1;const v=this.m.get(k);this.m.delete(k);this.m.set(k,v);return v}put(k,v){this.m.delete(k);this.m.set(k,v);if(this.m.size>this.c)this.m.delete(this.m.keys().next().value)}}`,
  "ex-token-bucket": `class TokenBucket{constructor(c,r,now=()=>Date.now()){this.c=c;this.r=r;this.now=now;this.t=c;this.last=now()}tryRemove(){const n=this.now();this.t=Math.min(this.c,this.t+((n-this.last)/1000)*this.r);this.last=n;if(this.t>=1){this.t-=1;return true}return false}}`,
  "ex-circuit-breaker": `function createBreaker(fn,{threshold=3,cooldownMs=1000,now=()=>Date.now()}={}){let f=0,open=false,at=0;return async(...a)=>{if(open){if(now()-at<cooldownMs)throw new Error('open')}try{const r=await fn(...a);f=0;open=false;return r}catch(e){f++;if(open||f>=threshold){open=true;at=now()}throw e}}}`,
};

const __sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
function __cmp(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = __cmp(a[i], b[i]); if (c) return c; }
    return a.length - b.length;
  }
  return JSON.stringify(a) < JSON.stringify(b) ? -1 : 1;
}
const __sorted = (arr: unknown[]) => [...arr].sort(__cmp);
type Node = { val: unknown; left: Node | null; right: Node | null };
function __tree(arr: unknown[]): Node | null {
  if (!arr.length || arr[0] === null) return null;
  const root: Node = { val: arr[0], left: null, right: null };
  const q = [root]; let i = 1;
  while (q.length && i < arr.length) {
    const n = q.shift()!;
    if (i < arr.length && arr[i] !== null) { n.left = { val: arr[i], left: null, right: null }; q.push(n.left); } i++;
    if (i < arr.length && arr[i] !== null) { n.right = { val: arr[i], left: null, right: null }; q.push(n.right); } i++;
  }
  return root;
}

describe("exercise bank", () => {
  it("every exercise has a reference solution and a valid topic", () => {
    for (const e of EXERCISES) {
      expect(SOLUTIONS[e.id], e.id).toBeTruthy();
      expect(TOPIC_MAP.has(e.topicId), e.topicId).toBe(true);
    }
    expect(EXERCISES.length).toBeGreaterThanOrEqual(45);
  });
  for (const e of EXERCISES) {
    it(`tests are correct: ${e.id}`, async () => {
      for (const t of e.tests) {
        const fn = new Function("__sleep", "__sorted", "__tree", `"use strict";\n${SOLUTIONS[e.id]}\n;return (async () => (${t.expr}))();`);
        const actual = await fn(__sleep, __sorted, __tree);
        expect(actual, `${e.id} › ${t.name}`).toEqual(t.expected);
      }
    });
  }
});
