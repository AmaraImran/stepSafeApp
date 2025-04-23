import { getDB } from "./db";
export const insertContact=async(name,phone)=>{
    const db=getDB();
    await db.runAsync(`
        Insert into sos_contacts(name,phone)values(?,?)`,[name,phone]
    )
};
export const fetchContacts=async()=>{
    const db=getDB();
   const result= await db.getAllAsync(`select * from sos_contacts`)
   console.log(result);
   return result
}

export const DeleteContacts=async(id)=>{
    const db=getDB();
    await db.runAsync(`delete from sos_contacts where id=?`,[id])
}
export const updatedContact=async(id,name,phone)=>{
    const db=getDB();
    await db.runAsync(`update sos_contacts set name=?,phone=? where id=?`,[name,phone,id])
}