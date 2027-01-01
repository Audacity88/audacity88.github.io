// Route, top line, highlighted line, caption. The same copy supplies image alt text.
export const cards = new Map([
  ['', ['AI agents', 'you can trust.', 'From an ambiguous brief to a working pilot.']],
  ['daily-business', ['Build days', 'of 2027', 'Every day I take one idea and build something that you can try.']],
  ['background', ['Background', '& education.', 'Beijing, Chicago and open source.']],
  ['consulting', ['AI', 'consulting.', 'Workflow audits, agent teams and phone lines.']],
  ['hire', ['Hire', 'Dan Gilles.', 'AI engineering and forward-deployed roles.']],
  ['work-with-me', ['Build a', 'project brief.', 'Pick a track. Answer three questions.']],
  ['resume', ['Dan Gilles', 'Résumé.', 'AI engineering, infrastructure and tools.']],
  ['meet-eve', ['Meet', 'Eve.', 'The AI who answers my phone.']],
  ['eve', ['Hello,', 'I’m Eve.', 'Dan’s AI assistant in English and Chinese.']],
  ['art', ['Fractals', '& photos.', 'Art by Dan Gilles.']],
  ['now', ['What I’m', 'working on.', 'Agent teams, Eyrie and ZeroClaw.']],
  ['property', ['Property', 'operations.', 'Building an AI platform for teams in China.']],
  ['universe', ['Explore the', 'universe.', 'A 3D tour of my work.']],
  ['projects/eyrie', ['Eyrie', 'Control room.', 'A local control room for AI agents.']],
  ['projects/swift-ship', ['swift-ship', 'Support desk.', 'AI for customer support.']],
  ['projects/witness-lexington', ['Witness', 'Lexington.', 'A 3D history game set in April 1775.']],
  ['projects/model-picker', ['Model', 'Picker.', 'AI model recommendations for a task.']],
  ['projects/codex-video-vision', ['codex-video-', 'vision', 'Video tools for Codex. Credited MIT port.']],
  ['projects/codex-skills', ['codex-skills', 'Workflows.', 'Reusable workflows for Codex.']],
  ['projects/chatgenius', ['ChatGenius', 'Team chat.', 'Slack-like chat with AI replies.']],
  ['projects/tono4', ['Tono4', '中文', 'Learn Chinese vocabulary through the camera.']],
]);

export function previewFor(route) {
  if (route === 'daily-business/day-1') route = 'daily-business';
  const copy = cards.get(route);
  if (!copy) return null;
  return {
    file: `social/${route.replace('projects/', '') || 'home'}-graph-v1.png`,
    alt: `Dan Gilles — ${copy.join(' ')}${route === 'daily-business' ? ' Day 1: Eve' : ''}`,
  };
}
