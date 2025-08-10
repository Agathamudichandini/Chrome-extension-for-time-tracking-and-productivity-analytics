function msToHMS(ms) {
  let totalSeconds = Math.floor(ms / 1000);
  let hours = Math.floor(totalSeconds / 3600);
  let minutes = Math.floor((totalSeconds % 3600) / 60);
  let seconds = totalSeconds % 60;
  return `${hours}h ${minutes}m ${seconds}s`;
}

function createDomainElement(domainData) {
  let div = document.createElement("div");
  div.classList.add("domain-entry", domainData.classification);
  div.textContent = `${domainData.domain} - ${msToHMS(domainData.timeSpent)} (${domainData.classification})`;
  return div;
}

function showSummary(data) {
  const container = document.getElementById("summary");
  container.innerHTML = "";
  
  if (!data || Object.keys(data).length === 0) {
    container.textContent = "No data tracked yet. Showing sample data...";
    
    // ✅ SAMPLE DATA PREVIEW
    const sampleData = {
      "youtube.com": { domain: "youtube.com", timeSpent: 7200000, classification: "unproductive" },
      "github.com": { domain: "github.com", timeSpent: 5400000, classification: "productive" },
      "wikipedia.org": { domain: "wikipedia.org", timeSpent: 3600000, classification: "neutral" }
    };
    
    Object.values(sampleData).forEach(domainData => {
      container.appendChild(createDomainElement(domainData));
    });
    return;
  }

  Object.values(data).forEach(domainData => {
    container.appendChild(createDomainElement(domainData));
  });
}
document.getElementById("exportBtn").addEventListener("click", () => {
  chrome.storage.local.get(["timeData"], (result) => {
    let data = result.timeData;

    if (!data || Object.keys(data).length === 0) {
      // ✅ Use sample data for testing
      data = {
        "youtube.com": { domain: "youtube.com", timeSpent: 7200000, classification: "unproductive" },
        "github.com": { domain: "github.com", timeSpent: 5400000, classification: "productive" },
        "wikipedia.org": { domain: "wikipedia.org", timeSpent: 3600000, classification: "neutral" }
      };
    }

    const report = generateWeeklyReport(data);
    downloadReport(report);
  });
});















function generateWeeklyReport(data) {
  let productiveTime = 0;
  let unproductiveTime = 0;
  let neutralTime = 0;

  for (let domain in data) {
    if (data[domain].classification === "productive")
      productiveTime += data[domain].timeSpent;
    else if (data[domain].classification === "unproductive")
      unproductiveTime += data[domain].timeSpent;
    else 
      neutralTime += data[domain].timeSpent;
  }

  return {
    generatedAt: new Date().toISOString(),
    productiveTime,
    unproductiveTime,
    neutralTime,
    details: data,
  };
}

function downloadReport(report) {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "weekly_productivity_report.json";
  a.click();
  URL.revokeObjectURL(url);
}

window.onload = () => {
  chrome.storage.local.get(["timeData"], (result) => {
    showSummary(result.timeData || {});
  });
};
