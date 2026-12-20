export class AssetManager { async json(path){try{const r=await fetch(path);if(!r.ok)throw Error(r.status);return await r.json()}catch{return null}} }
