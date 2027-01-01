import { Share } from 'react-native';

/**
 * Share the current list as plain text via system share sheet
 * @param {Object} list - The list object to share
 * @returns {Promise<void>}
 */
export const shareListAsText = async (list) => {
  try {
    const itemsText = list.items
      ?.map(item => `- ${item.name}`)
      .join('\n') || '(Wala pang items)';

    const text = `
🛒 **Palengke List: ${list.name}**
📅 Ocasyon: ${list.occasion || 'Walang Ocasyon'}
📝 Items (${list.items?.length || 0}):

${itemsText}

✅ Nabili: ${list.items?.filter(i => i.checked).length || 0} / ${list.items?.length || 0}
📋 Nilikha: ${new Date(list.created_at || Date.now()).toLocaleDateString('fil-PH')}

---
Nakakatuwa na pumili ng Palengke List App!
`;

    await Share.share({
      title: `Palengke List: ${list.name}`,
      message: text.trim(),
    });
  } catch (error) {
    console.error('Error sharing list:', error);
    throw error;
  }
};

/**
 * Download the current list as a .txt file
 * @param {Object} list - The list object to download
 * @returns {Promise<void>}
 */
export const downloadListAsTxt = async (list) => {
  try {
    const itemsText = list.items
      ?.map(item => `- ${item.name}`)
      .join('\n') || '(Wala pang items)';

    const text = `
🛒 Palengke List: ${list.name}
📅 Ocasyon: ${list.occasion || 'Walang Ocasyon'}
📝 Items (${list.items?.length || 0}):

${itemsText}

✅ Nabili: ${list.items?.filter(i => i.checked).length || 0} / ${list.items?.length || 0}
📋 Nilikha: ${new Date(list.created_at || Date.now()).toLocaleDateString('fil-PH')}

---
Nakakatuwa na pumili ng Palengke List App!
`.trim();

    // Create blob and download
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    // Create temporary anchor element
    const a = document.createElement('a');
    a.href = url;
    a.download = `palengke-list-${list.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')}.txt`;

    // Append to body, click, and clean up
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading list:', error);
    throw error;
  }
};