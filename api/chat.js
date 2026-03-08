function clean(s = '') {
  return String(s).trim();
}

function containsAny(text, keywords) {
  return keywords.some(k => text.includes(k));
}

function hasNumericCgpaPattern(text) {
  return /(cgpa|gpa)\s*(is|=|:)?\s*\d(\.\d+)?/.test(text) || /\b\d\.\d{1,2}\b/.test(text) && /(probation|dismiss|standing|cgpa|gpa)/.test(text);
}

function routeIntent(message, fileName = '') {
  const msg = (message || '').toLowerCase();
  const file = (fileName || '').toLowerCase();
  const t = `${msg} ${file}`.toLowerCase();
  const hasFile = Boolean(fileName);

  const formKeywords = ['appeal', 'dismissal appeal', 'add-drop', 'add/drop', 'withdrawal', 'deferment', 'form', 'application', 'rof-', 'medical leave form', 'industrial training form'];
  const standingKeywords = ['probation', 'academic standing', 'good standing', 'dismissed', 'dismissal', 'will i be dismissed', 'am i on probation', 'below 2.00'];
  const graduationKeywords = ['can i graduate', 'graduation', 'graduate', 'eligible', 'eligibility', 'remaining credits', 'credit hours left', 'credits left', 'compulsory subject', 'fyp', 'industrial training completed'];
  const transcriptKeywords = ['transcript', 'statement of results', 'semester results', 'result slip', 'results slip', 'course list', 'semester by semester', 'grades', 'credit summary'];
  const programmeKeywords = ['entry requirement', 'admission', 'intake', 'programme', 'programmes offered', 'duration', 'pathway', 'study plan', 'programme structure'];

  // 1) Forms/applications first
  if (containsAny(t, formKeywords)) return 'form';

  // 2) Academic standing / probation second, even if CGPA is present
  if (containsAny(msg, standingKeywords) || hasNumericCgpaPattern(msg)) return 'standing';

  // 3) Graduation eligibility third
  if (containsAny(msg, graduationKeywords)) return 'graduation';

  // 4) Transcript mode only when there is explicit transcript/result-slip context
  if (containsAny(msg, transcriptKeywords)) return 'transcript';
  if (hasFile && containsAny(file, ['transcript', 'result', 'results', 'statement', 'semester'])) return 'transcript';

  // 5) Programme guidance
  if (containsAny(msg, programmeKeywords)) return 'programme';

  return 'general';
}

function generalReply(message, fileName) {
  let out = `Issue Summary:\n- NAVIGATOR received a general academic enquiry.`;
  out += `\n\nExplanation:\n- V5 improves routing priority so probation, dismissal, graduation, transcript, and form questions are separated more reliably.`;
  out += `\n\nRecommended Action / Answer:\n1. Ask about programme structure, credit hours, or entry requirements.\n2. Ask about probation, dismissal, or appeal procedures.\n3. Upload a transcript or form only when you want file-based routing.`;
  if (fileName) out += `\n\nFile Detected:\n- ${fileName}`;
  if (message) out += `\n\nMessage Received:\n- ${message}`;
  out += `\n\nImportant Notes:\n- This is still a smarter demo. It is not yet connected to the live FEST handbook knowledge base.`;
  return out;
}

function transcriptReply(message, fileName) {
  return `Transcript Extract:\n• File: ${fileName || 'No file name detected'}\n• Mode: Transcript / Results Slip\n• Status: Transcript mode triggered successfully\n\nAcademic Standing:\n• Rule basis: In the live version, NAVIGATOR will use FEST handbook CGPA rules.\n• Student standing: Not computed in this demo unless a real transcript parser is connected.\n\nGraduation Eligibility:\n\nHandbook Requirement:\nTotal credit hours, compulsory components, and minimum CGPA must be checked in the live FEST knowledge layer.\n\nTranscript Evidence:\n${message ? message : 'Transcript uploaded or transcript-related query detected.'}\n\nEvaluation:\n• Credit requirement status: Demo only\n• CGPA requirement status: Demo only\n• Mandatory component status: Demo only\n\nVerdict:\nCannot confirm fully\n\nRemaining Requirement:\n• In the live version, NAVIGATOR will compare completed credits and compulsory subjects against the programme structure.\n\nImportant Notes:\n- V5 only enters transcript mode when there is explicit transcript/result-slip context.`;
}

function formReply(message, fileName) {
  return `Form Identified:\n${fileName || 'Academic form / appeal document detected'}\n\nPurpose:\n- NAVIGATOR classified this as a form or application-related case, not a graduation or transcript check.\n\nFields to Complete (Checklist):\n- Student particulars\n- Programme / semester details\n- Reason or justification\n- Signature and date\n- Any approval fields shown on the form\n\nAttachments Required:\n- Supporting evidence stated in the form\n- Any results slip, medical document, or appeal explanation if relevant\n\nSubmission Steps:\n1. Read the form title and confirm the exact process.\n2. Complete every required field clearly.\n3. Attach supporting documents.\n4. Submit to the faculty / registry point stated on the form.\n\nDeadline / Time Limit:\n- Check the form itself or the handbook rule for the relevant process.\n\nNotes / Common Mistakes:\n- Do not leave signature sections blank.\n- In V5, form questions are prioritised before transcript checks.\n\nMessage Received:\n- ${message || 'No extra message provided.'}`;
}

function standingReply(message) {
  return `Issue Summary:\n- This is an academic standing / probation / dismissal query.\n\nExplanation:\n- V5 correctly routes CGPA + probation questions into Academic Standing Mode instead of Transcript Mode.\n\nRecommended Action / Answer:\n1. If your CGPA is below the minimum good-standing threshold, you may be at academic risk, subject to official FEST regulations.\n2. Provide your exact CGPA or upload a transcript if you want a richer check later.\n3. Ask separately if you want probation, dismissal, or appeal guidance.\n\nImportant Notes:\n- This smarter demo does not yet compute the official verdict from the handbook.\n- The final probation/dismissal result must follow the FEST Academic Handbook.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function graduationReply(message) {
  return `Issue Summary:\n- This is a graduation eligibility / credit requirement query.\n\nExplanation:\n- NAVIGATOR recognises this as a graduation-related question and will eventually compare total credit hours, compulsory components, and CGPA against FEST programme rules.\n\nRecommended Action / Answer:\n1. Provide programme name and intake year.\n2. Upload a transcript or paste completed subjects with credits and grades.\n3. Ask for a graduation checklist if you want a structured response.\n\nImportant Notes:\n- V5 keeps graduation checks separate from academic standing and transcript-only routing.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

function programmeReply(message) {
  return `Issue Summary:\n- This is a programme information / entry requirement / duration query.\n\nExplanation:\n- NAVIGATOR can distinguish programme-related questions from transcript, standing, graduation, or form cases.\n\nRecommended Action / Answer:\n1. Ask for programme structure, credit hours, intake, or entry requirements.\n2. State the exact programme name for a more targeted answer.\n3. In the live version, NAVIGATOR will retrieve the relevant FEST handbook section.\n\nImportant Notes:\n- This is still a smarter demo layer and not yet the final handbook-connected brain.\n\nMessage Received:\n- ${message || 'No extra details provided.'}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ reply: 'NAVIGATOR V5 backend is live. Send a POST request to /api/chat.', mode: 'general' });
  }

  const contentType = req.headers['content-type'] || '';
  let message = '';
  let fileName = '';

  try {
    if (contentType.includes('application/json')) {
      const body = req.body || {};
      message = clean(body.message || '');
      fileName = clean(body.fileName || '');
    } else if (req.body && typeof req.body === 'object') {
      message = clean(req.body.message || '');
      fileName = clean(req.body.fileName || '');
    }
  } catch {}

  const intent = routeIntent(message, fileName);
  let reply;

  switch (intent) {
    case 'transcript':
      reply = transcriptReply(message, fileName);
      break;
    case 'form':
      reply = formReply(message, fileName);
      break;
    case 'standing':
      reply = standingReply(message);
      break;
    case 'graduation':
      reply = graduationReply(message);
      break;
    case 'programme':
      reply = programmeReply(message);
      break;
    default:
      reply = generalReply(message, fileName);
  }

  return res.status(200).json({ reply, mode: intent });
}
