// Paid speech routes in the tester preview answer only to holders of the tester access code.
// Production never sets PREVIEW_ACCESS_CODE, so this check is off there. The preview workflow
// installs the Google keys only together with this code (see .github/workflows/preview.yml).
export function previewDenied(request: Request): Response | null {
  const code = process.env['PREVIEW_ACCESS_CODE'];
  if (!code) return null;
  const given = request.headers.get('x-alif-access') ?? '';
  // Constant-time compare, so the code cannot be guessed from response timing.
  let diff = given.length ^ code.length;
  for (let i = 0; i < code.length; i++) diff |= code.charCodeAt(i) ^ given.charCodeAt(i % Math.max(given.length, 1));
  return diff === 0 ? null : Response.json({error: 'Enter the tester access code to use cloud speech.'}, {status: 401});
}
