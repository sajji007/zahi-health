import * as seed from './seed.js';
// Creates the tables and reference data the first time. Shared by the server and the on-phone demo.
export async function init({q,tx,exec},schema){
  const [{t}]=await q("select to_regclass('public.schema_version')::text t");
  if(!t){
    await exec('BEGIN;CREATE TABLE schema_version(v int not null);'+schema+';INSERT INTO schema_version VALUES(1);COMMIT;');
    await tx(async q=>{
      for(const c of seed.cities)await q('insert into cities(name_en,name_ur,district,province) values($1,$2,$3,$4)',c);
      for(const c of seed.specialties)await q('insert into specialties(name_en,name_ur) values($1,$2)',c);
      for(const c of seed.emergency)await q("insert into emergency_contacts(name_en,name_ur,phone,source) values($1,$2,$3,'National short code - confirm local coverage before launch')",c);
      for(const [k,v] of Object.entries(seed.settings))await q('insert into settings values($1,$2)',[k,v]);
    });
  }
}
