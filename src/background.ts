const INDEX_URL = chrome.runtime.getURL('index.html')

chrome.action.onClicked.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: INDEX_URL })
  const existing = tabs[0]

  if (existing?.id !== undefined) {
    await chrome.tabs.update(existing.id, { active: true })
    if (existing.windowId !== undefined) {
      await chrome.windows.update(existing.windowId, { focused: true })
    }
    return
  }

  await chrome.tabs.create({ url: INDEX_URL })
})
