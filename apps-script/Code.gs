const SHEETS = ['Trips','Users','Categories','Bills','BillDetails','PaymentHistory','BillImages'];
const HEADERS = {
  Trips: ['id','name','description','start_date','end_date','currency','created_at','updated_at','is_deleted','deleted_at'],
  Users: ['id','name','avatar_color','avatar','note','created_at','updated_at','is_deleted','deleted_at'],
  Categories: ['id','name','icon','color','sort_order','is_active'],
  Bills: ['id','trip_id','name','category_id','total_amount','paid_by_user_id','split_method','note','bill_date','payment_date','created_at','updated_at','is_deleted','deleted_at'],
  BillDetails: ['id','bill_id','debtor_user_id','creditor_user_id','allocated_amount','amount_due','amount_paid','status','note','created_at','updated_at','paid_at'],
  PaymentHistory: ['id','bill_id','bill_detail_id','debtor_user_id','creditor_user_id','amount','paid_at','action_source','request_id','note'],
  BillImages: ['id','bill_id','file_name','mime_type','image_url','created_at','is_deleted','deleted_at'],
};

function doGet(e) {
  let requestId = '';
  try {
    requestId = e && e.parameter ? e.parameter.requestId || '' : '';
    const action = e && e.parameter && e.parameter.action ? e.parameter.action : 'app.health';
    const payload = e && e.parameter && e.parameter.payload ? JSON.parse(e.parameter.payload) : {};
    if (action === 'payment.confirmDetail' || action === 'payment.confirmBill') payload.requestId = requestId;
    const writeActions = ['trip.create','trip.update','user.create','user.update','user.softDelete','user.restore','bill.create','bill.update','bill.softDelete','bill.restore','payment.confirmDetail','payment.confirmBill','billImage.uploadChunk','billImage.uploadFinalize','billImage.uploadAbort','billImage.delete','billImage.deleteByBill'];
    if (writeActions.indexOf(action) >= 0 && !requestId) throw appError('VALIDATION_ERROR','Thiếu requestId.');
    const data = writeActions.indexOf(action) >= 0
      ? executeWrite(requestId, () => routeAction(action,payload))
      : routeAction(action,payload);
    return jsonResponse({success:true,data,error:null,meta:{requestId,timestamp:new Date().toISOString()}});
  } catch (error) {
    const code = error.code || 'SERVER_ERROR';
    const message = error.message || 'Lỗi máy chủ Apps Script.';
    return jsonResponse({success:false,data:null,error:{code,message},meta:{requestId,timestamp:new Date().toISOString()}});
  }

}

function cleanupProperties() {
  const props=PropertiesService.getScriptProperties();
  const all=props.getProperties();
  const keys=Object.keys(all).filter(key=>key.indexOf('IMG_')===0 || key.indexOf('IDEMPOTENCY:')===0);
  keys.forEach(key=>props.deleteProperty(key));
  return {deleted:keys.length};
}

function doPost(e) {
  let requestId = '';
  try {
    const body = JSON.parse(e.postData.contents);
    requestId = body.requestId || '';
    const action = body.action;
    const payload = body.payload || {};
    if (action === 'payment.confirmDetail' || action === 'payment.confirmBill') payload.requestId = requestId;
    if (!action) throw appError('VALIDATION_ERROR','Thiếu action.');
    if (!requestId) throw appError('VALIDATION_ERROR','Thiếu requestId.');
    const writeActions = ['trip.create','trip.update','user.create','user.update','user.softDelete','user.restore','bill.create','bill.update','bill.softDelete','bill.restore','payment.confirmDetail','payment.confirmBill','billImage.uploadChunk','billImage.uploadFinalize','billImage.uploadAbort','billImage.delete','billImage.deleteByBill'];
    const data = writeActions.indexOf(action) >= 0 ? executeWrite(requestId, () => routeAction(action,payload)) : routeAction(action,payload);
    return jsonResponse({success:true,data,error:null,meta:{requestId,timestamp:new Date().toISOString()}});
  } catch (error) {
    const code = error.code || 'SERVER_ERROR';
    const message = code === 'SERVER_ERROR' ? 'Lỗi máy chủ Apps Script.' : error.message;
    return jsonResponse({success:false,data:null,error:{code,message},meta:{requestId,timestamp:new Date().toISOString()}});
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function appError(code,message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function executeWrite(requestId, handler) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return handler();
  } finally {
    lock.releaseLock();
  }
}

function routeAction(action,payload) {
  switch(action) {
    case 'app.health': return {status:'ok',timestamp:new Date().toISOString()};
    case 'trip.list': return readRows('Trips').filter(r=>!r.is_deleted);
    case 'trip.create': return createTrip(payload);
    case 'trip.update': return updateTrip(payload);
    case 'user.list': return readRows('Users');
    case 'user.create': return createUser(payload);
    case 'user.update': return updateUser(payload);
    case 'user.softDelete': return softDeleteUser(payload);
    case 'user.restore': return restoreUser(payload);
    case 'category.list': return readRows('Categories').filter(r=>r.is_active);
    case 'bill.list': return listBills();
    case 'bill.get': return getBill(payload.id);
    case 'bill.create': return createBill(payload);
    case 'bill.update': return updateBill(payload);
    case 'bill.softDelete': return softDeleteBill(payload);
    case 'bill.restore': return restoreBill(payload);
    case 'payment.confirmDetail': return confirmDetail(payload);
    case 'payment.confirmBill': return confirmBill(payload);
    case 'payment.history': return readRows('PaymentHistory');
    case 'billImage.list': return readRows('BillImages').filter(r=>!r.is_deleted);
    case 'billImage.uploadChunk': return uploadBillImageChunk(payload);
    case 'billImage.uploadFinalize': return finalizeBillImageUpload(payload);
    case 'billImage.uploadAbort': return abortBillImageUpload(payload);
    case 'billImage.delete': return deleteBillImage(payload);
    case 'billImage.deleteByBill': return deleteBillImagesByBill(payload);
    case 'report.summary': return reportSummary();
    case 'report.expenses': return reportExpenses();
    default: throw appError('VALIDATION_ERROR','Action không hỗ trợ.');
  }
}

function getSpreadsheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw appError('SERVER_ERROR','Chưa cấu hình SPREADSHEET_ID.');
  return SpreadsheetApp.openById(id);
}

function getSheet(name) {
  let sheet = getSpreadsheet().getSheetByName(name);
  if (!sheet && name === 'BillImages') {
    const existing = getSpreadsheet().getSheets().filter(s=>s.getName().trim()===name)[0];
    sheet = existing || getSpreadsheet().insertSheet(name);
    if (sheet.getLastRow()===0) sheet.getRange(1,1,1,HEADERS[name].length).setValues([HEADERS[name]]);
  }
  if (!sheet) throw appError('SERVER_ERROR','Không tìm thấy sheet ' + name + '.');
  const header = sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0];
  const expected = HEADERS[name];
  if (header.join('|') !== expected.join('|')) throw appError('SERVER_ERROR','Header sheet ' + name + ' không đúng.');
  return sheet;
}

function readRows(name) {
  const sheet = getSheet(name);
  if (sheet.getLastRow() < 2) return [];
  const values = sheet.getRange(2,1,sheet.getLastRow()-1,sheet.getLastColumn()).getValues();
  return values.map(row => {
    const obj = {};
    HEADERS[name].forEach((key,i)=>obj[key]=normalizeValue(key,row[i]));
    return obj;
  });
}

function normalizeValue(key,value) {
  if (value === '' || value === null) return key === 'is_deleted' || key === 'is_active' ? false : undefined;
  if (key === 'is_deleted' || key === 'is_active') return value === true || value === 'TRUE' || value === 'true';
  if (['total_amount','allocated_amount','amount_due','amount_paid','amount','sort_order'].indexOf(key)>=0) return Number(value);
  return value instanceof Date ? value.toISOString() : String(value);
}

function writeRows(name,rows) {
  const sheet = getSheet(name);
  const headers = HEADERS[name];
  const last = Math.max(sheet.getLastRow(),2);
  sheet.getRange(2,1,last-1,headers.length).clearContent();
  if (!rows.length) return;
  const values = rows.map(row=>headers.map(key=>row[key] === undefined ? '' : row[key]));
  sheet.getRange(2,1,values.length,headers.length).setValues(values);
}

function appendRow(name,row) {
  const sheet = getSheet(name);
  sheet.appendRow(HEADERS[name].map(key=>row[key] === undefined ? '' : row[key]));
}

function setRow(name,id,updates) {
  const rows = readRows(name);
  const index = rows.findIndex(r=>r.id===id);
  if (index<0) throw appError('NOT_FOUND','Không tìm thấy record.');
  rows[index] = Object.assign({},rows[index],updates);
  writeRows(name,rows);
  return rows[index];
}

function findRow(name,id) {
  const row = readRows(name).find(r=>r.id===id);
  if (!row) throw appError('NOT_FOUND','Không tìm thấy record.');
  return row;
}

function requireText(value,label) {
  if (typeof value !== 'string' || !value.trim()) throw appError('VALIDATION_ERROR','Thiếu ' + label + '.');
  return value.trim();
}

function requireNumber(value,label) {
  const number = Number(value);
  if (!isFinite(number)) throw appError('VALIDATION_ERROR',label + ' phải là số.');
  return number;
}

function requireUuid(value,label) {
  const text = requireText(value,label);
  if (!/^([0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(text)) throw appError('VALIDATION_ERROR',label + ' không hợp lệ.');
  return text;
}

function now() { return new Date().toISOString(); }
function uuid() { return Utilities.getUuid(); }

function createTrip(p) {
  const timestamp = now();
  const row = {id:uuid(),name:requireText(p.name,'Tên chuyến đi'),description:p.description||'',start_date:p.start_date||'',end_date:p.end_date||'',currency:p.currency||'VND',created_at:timestamp,updated_at:timestamp,is_deleted:false,deleted_at:''};
  appendRow('Trips',row); return row;
}

function updateTrip(p) {
  const id=requireUuid(p.id,'Trip ID');
  const current=findRow('Trips',id);
  if (p.updated_at && p.updated_at!==current.updated_at) throw appError('CONFLICT','Dữ liệu chuyến đi đã thay đổi.');
  return setRow('Trips',id,{name:requireText(p.name,'Tên chuyến đi'),description:p.description||'',start_date:p.start_date||'',end_date:p.end_date||'',currency:p.currency||'VND',updated_at:now()});
}

function createUser(p) {
  const timestamp=now();
  const row={id:uuid(),name:requireText(p.name,'Tên thành viên'),avatar_color:p.avatar_color||'',avatar:p.avatar||'',note:p.note||'',created_at:timestamp,updated_at:timestamp,is_deleted:false,deleted_at:''};
  appendRow('Users',row); return row;
}

function updateUser(p) {
  const id=requireUuid(p.id,'User ID');
  const current=findRow('Users',id);
  if (p.updated_at && p.updated_at!==current.updated_at) throw appError('CONFLICT','Dữ liệu thành viên đã thay đổi.');
  return setRow('Users',id,{name:requireText(p.name,'Tên thành viên'),avatar_color:p.avatar_color||'',avatar:p.avatar||'',note:p.note||'',updated_at:now()});
}

function softDeleteUser(p) {
  const id=requireUuid(p.id,'User ID');
  const current=findRow('Users',id);
  if (current.is_deleted) return current;
  return setRow('Users',id,{is_deleted:true,deleted_at:now(),updated_at:now()});
}

function restoreUser(p) {
  const id=requireUuid(p.id,'User ID');
  return setRow('Users',id,{is_deleted:false,deleted_at:'',updated_at:now()});
}

function listBills() {
  const details = readRows('BillDetails');
  return readRows('Bills').map(bill=>Object.assign({},bill,{details:details.filter(d=>d.bill_id===bill.id)}));
}

function getBill(id) {
  const bill=findRow('Bills',requireUuid(id,'Bill ID'));
  bill.details=readRows('BillDetails').filter(d=>d.bill_id===bill.id);
  return bill;
}

function equalSplit(total,userIds) {
  const base=Math.floor(total/userIds.length);
  let remainder=total-base*userIds.length;
  return userIds.map(userId=>{const extra=remainder>0?1:0;remainder-=extra;return {userId,amount:base+extra};});
}

function buildAllocations(p) {
  const participants=(p.participants||[]).map(id=>requireUuid(id,'Participant ID'));
  if (!participants.length) throw appError('VALIDATION_ERROR','Cần ít nhất một thành viên.');
  const total=requireNumber(p.total_amount,'Tổng tiền');
  if (total<=0) throw appError('VALIDATION_ERROR','Tổng tiền phải dương.');
  if (p.split_method==='EQUAL') return equalSplit(total,participants);
  if (p.split_method==='CUSTOM') {
    const allocations=(p.allocations||[]);
    const map={};
    allocations.forEach(a=>map[requireUuid(a.userId,'Participant ID')]=requireNumber(a.amount,'Phân bổ'));
    const result=participants.map(userId=>({userId,amount:map[userId]===undefined?0:map[userId]}));
    const sum=result.reduce((a,b)=>a+b.amount,0);
    if (sum!==total || result.some(r=>r.amount<0)) throw appError('VALIDATION_ERROR','Tổng phân bổ không bằng tổng bill.');
    return result;
  }
  throw appError('VALIDATION_ERROR','Split method không hợp lệ.');
}

function validateBillPayload(p) {
  const tripId=requireUuid(p.trip_id,'Trip ID');
  const paidBy=requireUuid(p.paid_by_user_id,'Người ứng tiền');
  findRow('Trips',tripId);
  const paid=findRow('Users',paidBy);
  if (paid.is_deleted) throw appError('VALIDATION_ERROR','Người ứng tiền đã xóa mềm.');
  const allocations=buildAllocations(p);
  allocations.forEach(a=>{
    const user=findRow('Users',a.userId);
    if (user.is_deleted) throw appError('VALIDATION_ERROR','Thành viên đã xóa mềm.');
  });
  return {tripId,paidBy,allocations};
}

function createBill(p) {
  const validated=validateBillPayload(p);
  const timestamp=now();
  const billId=p.id ? requireUuid(p.id,'Bill ID') : uuid();
  const bill={id:billId,trip_id:validated.tripId,name:requireText(p.name,'Tên bill'),category_id:p.category_id||'',total_amount:requireNumber(p.total_amount,'Tổng tiền'),paid_by_user_id:validated.paidBy,split_method:p.split_method,note:p.note||'',bill_date:timestamp,payment_date:p.payment_date||timestamp,created_at:timestamp,updated_at:timestamp,is_deleted:false,deleted_at:''};
  appendRow('Bills',bill);
  validated.allocations.filter(a=>a.userId!==validated.paidBy).forEach(a=>{
    appendRow('BillDetails',{id:uuid(),bill_id:billId,debtor_user_id:a.userId,creditor_user_id:validated.paidBy,allocated_amount:a.amount,amount_due:a.amount,amount_paid:0,status:'UNPAID',note:'',created_at:timestamp,updated_at:timestamp,paid_at:''});
  });
  return getBill(billId);
}

function updateBill(p) {
  const id=requireUuid(p.id,'Bill ID');
  const current=findRow('Bills',id);
  if (p.updated_at && p.updated_at!==current.updated_at) throw appError('CONFLICT','Bill đã thay đổi.');
  const validated=validateBillPayload(p);
  const oldDetails=readRows('BillDetails').filter(d=>d.bill_id===id);
  const paidDetails=oldDetails.filter(d=>d.status==='PAID');
  const oldAllocations=oldDetails.reduce((map,d)=>{map[d.debtor_user_id]=d.allocated_amount;return map;},{});
  const newAllocations=validated.allocations.reduce((map,a)=>{if(a.userId!==validated.paidBy) map[a.userId]=a.amount;return map;},{});
  const sameAllocations=Object.keys(oldAllocations).length===Object.keys(newAllocations).length && Object.keys(oldAllocations).every(key=>oldAllocations[key]===newAllocations[key]);
  if (paidDetails.length && (validated.paidBy!==current.paid_by_user_id || !sameAllocations)) throw appError('CONFLICT','Bill đã có thanh toán; thay đổi người ứng tiền/phân bổ không thể reconcile an toàn.');
  const timestamp=now();
  setRow('Bills',id,{trip_id:validated.tripId,name:requireText(p.name,'Tên bill'),category_id:p.category_id||'',total_amount:requireNumber(p.total_amount,'Tổng tiền'),paid_by_user_id:validated.paidBy,split_method:p.split_method,note:p.note||'',bill_date:current.bill_date,payment_date:p.payment_date||current.payment_date||current.bill_date,updated_at:timestamp});
  if (!paidDetails.length) {
    const all=readRows('BillDetails').filter(d=>d.bill_id!==id);
    validated.allocations.filter(a=>a.userId!==validated.paidBy).forEach(a=>all.push({id:uuid(),bill_id:id,debtor_user_id:a.userId,creditor_user_id:validated.paidBy,allocated_amount:a.amount,amount_due:a.amount,amount_paid:0,status:'UNPAID',note:'',created_at:timestamp,updated_at:timestamp,paid_at:''}));
    writeRows('BillDetails',all);
  }
  return getBill(id);
}

function softDeleteBill(p) {
  const id=requireUuid(p.id,'Bill ID');
  return setRow('Bills',id,{is_deleted:true,deleted_at:now(),updated_at:now()});
}

function restoreBill(p) {
  const id=requireUuid(p.id,'Bill ID');
  return setRow('Bills',id,{is_deleted:false,deleted_at:'',updated_at:now()});
}

function getOrCreateImageFolder() {
  const folders=DriveApp.getFoldersByName('Bill Manager Images');
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder('Bill Manager Images');
}

function getUploadTempRoot(createIfMissing) {
  const root=DriveApp.getRootFolder();
  const folders=root.getFoldersByName('Bill Manager Upload Temp');
  if (folders.hasNext()) return folders.next();
  return createIfMissing ? root.createFolder('Bill Manager Upload Temp') : null;
}

function getUploadTempFolder(uploadId,createIfMissing) {
  const root=getUploadTempRoot(createIfMissing);
  if (!root) return null;
  const folders=root.getFoldersByName(uploadId);
  if (folders.hasNext()) return folders.next();
  return createIfMissing ? root.createFolder(uploadId) : null;
}

function clearUploadFolder(folder) {
  const files=folder.getFiles();
  while (files.hasNext()) {
    const file=files.next();
    file.setContent('');
    file.setTrashed(true);
  }
  folder.setTrashed(true);
  return true;
}

function clearUploadTempFolder(uploadId) {
  const folder=getUploadTempFolder(uploadId,false);
  return folder ? clearUploadFolder(folder) : false;
}

function cleanupStaleUploadFolders() {
  const root=getUploadTempRoot(false);
  if (!root) return 0;
  const cutoff=Date.now()-24*60*60*1000;
  const folders=root.getFolders();
  let deleted=0;
  while (folders.hasNext()) {
    const folder=folders.next();
    if (folder.getDateCreated().getTime()<cutoff) {
      clearUploadFolder(folder);
      deleted++;
    }
  }
  return deleted;
}

function uploadBillImageChunk(p) {
  const uploadId=requireUuid(p.uploadId,'Upload ID');
  const chunkIndex=requireNumber(p.chunkIndex,'Chunk index');
  const totalChunks=requireNumber(p.totalChunks,'Total chunks');
  const chunk=requireText(p.chunk,'Chunk');
  if (!Number.isInteger(chunkIndex) || !Number.isInteger(totalChunks) || chunkIndex<0 || totalChunks<1 || chunkIndex>=totalChunks) {
    throw appError('VALIDATION_ERROR','Chunk index không hợp lệ.');
  }
  if (chunkIndex===0) cleanupStaleUploadFolders();
  const folder=getUploadTempFolder(uploadId,true);
  const savedTotal=folder.getDescription();
  if (savedTotal && Number(savedTotal)!==totalChunks) throw appError('CONFLICT','Số lượng chunk ảnh không khớp.');
  folder.setDescription(String(totalChunks));
  const chunkName=String(chunkIndex).padStart(8,'0') + '.txt';
  const existing=folder.getFilesByName(chunkName);
  while (existing.hasNext()) {
    const file=existing.next();
    file.setContent('');
    file.setTrashed(true);
  }
  folder.createFile(chunkName,chunk,'text/plain');
  return {uploadId,chunkIndex,totalChunks};
}

function finalizeBillImageUpload(p) {
  const uploadId=requireUuid(p.uploadId,'Upload ID');
  const folder=getUploadTempFolder(uploadId,false);
  if (!folder) throw appError('VALIDATION_ERROR','Không tìm thấy dữ liệu ảnh tạm.');
  const totalChunks=requireNumber(folder.getDescription(),'Total chunks');
  if (!Number.isInteger(totalChunks) || totalChunks<1) throw appError('VALIDATION_ERROR','Thông tin chunk ảnh không hợp lệ.');
  const fileName=requireText(p.fileName,'Tên file');
  const mimeType=requireText(p.mimeType,'Mime type');
  const chunks=[];
  for (let i=0;i<totalChunks;i++) {
    const files=folder.getFilesByName(String(i).padStart(8,'0') + '.txt');
    if (!files.hasNext()) throw appError('VALIDATION_ERROR','Thiếu chunk ảnh.');
    chunks.push(files.next().getBlob().getDataAsString('UTF-8'));
  }
  const base64=chunks.join('');
  clearUploadTempFolder(uploadId);
  return uploadBillImage({billId:p.billId,fileName,mimeType,base64});
}

function abortBillImageUpload(p) {
  const uploadId=requireUuid(p.uploadId,'Upload ID');
  return {uploadId,deleted:clearUploadTempFolder(uploadId)};
}

function uploadBillImage(p) {
  const billId=requireUuid(p.billId,'Bill ID');
  const fileName=requireText(p.fileName,'Tên file');
  const mimeType=requireText(p.mimeType,'Mime type');
  const base64=requireText(p.base64,'Base64');
  const blob=Utilities.newBlob(Utilities.base64Decode(base64),mimeType,fileName);
  const file=getOrCreateImageFolder().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK,DriveApp.Permission.VIEW);
  const timestamp=now();
  const row={id:uuid(),bill_id:billId,file_name:fileName,mime_type:mimeType,image_url:file.getUrl(),created_at:timestamp,is_deleted:false,deleted_at:''};
  appendRow('BillImages',row);
  return row;
}

function deleteBillImage(p) {
  const id=requireUuid(p.id,'BillImage ID');
  return setRow('BillImages',id,{is_deleted:true,deleted_at:now()});
}

function deleteBillImagesByBill(p) {
  const billId=requireUuid(p.billId,'Bill ID');
  const rows=readRows('BillImages').filter(r=>r.bill_id===billId && !r.is_deleted);
  rows.forEach(r=>setRow('BillImages',r.id,{is_deleted:true,deleted_at:now()}));
  return {billId,deleted:rows.length};
}

function confirmDetail(p) {
  const id=requireUuid(p.billDetailId,'BillDetail ID');
  const detail=findRow('BillDetails',id);
  if (detail.status==='PAID') throw appError('CONFLICT','Khoản này đã thanh toán.');
  const timestamp=now();
  setRow('BillDetails',id,{amount_paid:detail.amount_due,status:'PAID',paid_at:timestamp,updated_at:timestamp});
  appendRow('PaymentHistory',{id:uuid(),bill_id:detail.bill_id,bill_detail_id:id,debtor_user_id:detail.debtor_user_id,creditor_user_id:detail.creditor_user_id,amount:detail.amount_due,paid_at:timestamp,action_source:'DETAIL',request_id:p.requestId||'',note:''});
  return getBill(detail.bill_id);
}

function confirmBill(p) {
  const billId=requireUuid(p.billId,'Bill ID');
  const details=readRows('BillDetails').filter(d=>d.bill_id===billId && d.status==='UNPAID');
  if (!details.length) throw appError('CONFLICT','Bill không còn khoản nợ.');
  const timestamp=now();
  details.forEach(detail=>{
    setRow('BillDetails',detail.id,{amount_paid:detail.amount_due,status:'PAID',paid_at:timestamp,updated_at:timestamp});
    appendRow('PaymentHistory',{id:uuid(),bill_id:billId,bill_detail_id:detail.id,debtor_user_id:detail.debtor_user_id,creditor_user_id:detail.creditor_user_id,amount:detail.amount_due,paid_at:timestamp,action_source:'BILL_MASTER',request_id:p.requestId||'',note:''});
  });
  return getBill(billId);
}

function reportSummary() {
  const bills=readRows('Bills').filter(b=>!b.is_deleted);
  const details=readRows('BillDetails').filter(d=>bills.some(b=>b.id===d.bill_id));
  const collected=details.reduce((s,d)=>s+d.amount_paid,0);
  const outstanding=details.reduce((s,d)=>s+d.amount_due-d.amount_paid,0);
  const billStatus=bills.map(b=>{const ds=details.filter(d=>d.bill_id===b.id);if(!ds.length)return 'NO_DEBT';const paid=ds.filter(d=>d.status==='PAID').length;return paid===0?'UNPAID':paid===ds.length?'PAID':'PARTIAL';});
  return {totalCost:bills.reduce((s,b)=>s+b.total_amount,0),collected,outstanding,billCount:bills.length,paidBillCount:billStatus.filter(s=>s==='PAID'||s==='NO_DEBT').length,outstandingBillCount:billStatus.filter(s=>s==='UNPAID'||s==='PARTIAL').length};
}

function reportExpenses() {
  const bills=readRows('Bills').filter(b=>!b.is_deleted);
  const details=readRows('BillDetails').filter(d=>bills.some(b=>b.id===d.bill_id));
  const categories=readRows('Categories');
  const users=readRows('Users');
  const byCategory=categories.map(c=>({categoryId:c.id,name:c.name,total:bills.filter(b=>b.category_id===c.id).reduce((s,b)=>s+b.total_amount,0)}));
  const byDate=bills.reduce((map,b)=>{const date=String(b.bill_date).slice(0,10);map[date]=(map[date]||0)+b.total_amount;return map;},{});
  const byMember=users.map(u=>({userId:u.id,name:u.name,total:details.filter(d=>d.debtor_user_id===u.id).reduce((s,d)=>s+d.amount_due,0)}));
  return {byCategory,byDate:Object.keys(byDate).sort().map(date=>({date,total:byDate[date]})),byMember};
}
