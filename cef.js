// CEF View - Read Only
function initCEF() {
    document.getElementById('cefView').classList.remove('hidden');
    document.getElementById('loginPanel').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    renderCEFDashboard();
}

function showCEFTab(tabId) {
    document.querySelectorAll('.cef-tab-content').forEach(t => t.classList.add('hidden'));
    document.getElementById(tabId).classList.remove('hidden');
    document.querySelectorAll('.cef-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function renderCEFDashboard() {
    let totalActual = 0;
    let totalTarget = 0;
    let cefStats = {};

    ALL_CEF_NAMES.forEach(cef => {
        cefStats[cef] = { actual: 0, target: 0 };
    });

    dashboardData.forEach(item => {
        let itemActual = 0;
        let itemTarget = 0;
        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            itemActual += calc.actual;
            itemTarget += calc.target;
        });
        cefStats[item.cef].actual += itemActual;
        cefStats[item.cef].target += itemTarget;
        totalActual += itemActual;
        totalTarget += itemTarget;
    });

    let html = '<div class="scorecard-grid">';
    ALL_CEF_NAMES.forEach(cefName => {
        const stats = cefStats[cefName];
        const pct = stats.target > 0 ? (stats.actual / stats.target) : 0;
        const color = getCefColor(cefName);
        const cefData = dashboardData.filter(d => d.cef === cefName);
        const snu = cefData[0]?.snu || '';
        const share = cefData[0]?.share || 0;

        html += '<div class="scorecard" style="cursor:pointer" onclick="showCEFDetail('' + cefName + '')">';
        html += '<div class="scorecard-header" style="background:' + color + '">';
        html += cefName + ' <span style="opacity:0.8;font-size:13px">| ' + snu + '</span>';
        html += '</div>';
        html += '<div class="scorecard-body">';
        html += '<div class="scorecard-stat" style="font-size:24px;font-weight:700;color:' + color + '">';
        html += '<span>Overall</span><span>' + (pct*100).toFixed(1) + '%</span></div>';
        html += '<div class="scorecard-stat"><span>Status</span><span class="' + getStatusClass(pct) + '">' + getStatusText(pct) + '</span></div>';
        html += '<div class="scorecard-stat"><span>Actual</span><span class="actual">' + stats.actual.toFixed(0) + '</span></div>';
        html += '<div class="scorecard-stat"><span>Target</span><span class="target">' + stats.target.toFixed(1) + '</span></div>';
        html += '<div class="scorecard-stat"><span>Indicators</span><span>' + cefData.length + '</span></div>';
        html += '<div style="text-align:center;margin-top:10px;color:#666;font-size:12px">Click for details →</div>';
        html += '</div></div>';
    });
    html += '</div>';

    document.getElementById('cefDashboard').innerHTML = html;
    renderCEFHeatmap();
}

function showCEFDetail(cefName) {
    document.getElementById('cefDashboard').classList.add('hidden');
    document.getElementById('cefDetail').classList.remove('hidden');
    document.getElementById('cefDetailName').textContent = cefName + ' - Detailed Progress';

    const cefData = dashboardData.filter(d => d.cef === cefName);
    const color = getCefColor(cefName);

    let html = '<div class="section-title">Weekly Progress by Indicator</div>';
    html += '<div class="table-scroll"><table><thead><tr><th>Indicator</th><th>Annual</th><th>So Far</th>';
    WEEKS.forEach(w => {
        html += '<th class="week-header month-' + w.month.toLowerCase().substring(0,3) + '">' + w.week + '</th>';
    });
    html += '<th>Total Actual</th><th>Total Target</th><th>%</th><th>Status</th></tr></thead><tbody>';

    let totalActual = 0;
    let totalTarget = 0;

    cefData.forEach(item => {
        html += '<tr><td class="indicator">' + item.indicator + '</td>';
        html += '<td>' + (item.annual_plan || 0) + '</td>';
        html += '<td>' + (item.so_far || 0) + '</td>';

        let itemActual = 0;
        let itemTarget = 0;

        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            itemActual += calc.actual;
            itemTarget += calc.target;

            const cellColor = calc.pct >= 0.8 ? '#c8e6c9' : calc.pct >= 0.5 ? '#ffe0b2' : '#ffcdd2';
            const textColor = calc.pct >= 0.8 ? '#1b5e20' : calc.pct >= 0.5 ? '#e65100' : '#b71c1c';
            html += '<td style="background:' + cellColor + ';color:' + textColor + ';font-weight:700">' + calc.actual + '/' + calc.target.toFixed(0) + '</td>';
        });

        const itemPct = itemTarget > 0 ? (itemActual / itemTarget) : 0;
        totalActual += itemActual;
        totalTarget += itemTarget;

        html += '<td class="actual">' + itemActual.toFixed(0) + '</td>';
        html += '<td class="target">' + itemTarget.toFixed(1) + '</td>';
        html += '<td class="' + getStatusClass(itemPct) + '">' + (itemPct*100).toFixed(0) + '%</td>';
        html += '<td class="' + getStatusClass(itemPct) + '">' + getStatusText(itemPct) + '</td></tr>';
    });

    const overallPct = totalTarget > 0 ? (totalActual / totalTarget) : 0;
    html += '<tr style="font-weight:700;background:#f5f5f5"><td colspan="3">TOTAL</td>';
    WEEKS.forEach(() => html += '<td>-</td>');
    html += '<td class="actual">' + totalActual.toFixed(0) + '</td>';
    html += '<td class="target">' + totalTarget.toFixed(1) + '</td>';
    html += '<td class="' + getStatusClass(overallPct) + '">' + (overallPct*100).toFixed(0) + '%</td>';
    html += '<td class="' + getStatusClass(overallPct) + '">' + getStatusText(overallPct) + '</td></tr>';

    html += '</tbody></table></div>';

    // Weekly breakdown bars
    html += '<div class="section-title">Weekly Achievement Breakdown</div>';
    html += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px">';

    WEEKS.forEach((w, wIdx) => {
        let weekActual = 0;
        let weekTarget = 0;
        cefData.forEach(item => {
            const calc = calculateWeekData(item, wIdx);
            weekActual += calc.actual;
            weekTarget += calc.target;
        });
        const weekPct = weekTarget > 0 ? (weekActual / weekTarget) : 0;
        const barColor = weekPct >= 0.8 ? '#4caf50' : weekPct >= 0.5 ? '#ff9800' : '#f44336';
        const barWidth = Math.min(weekPct * 100, 100);

        html += '<div style="background:white;padding:15px;border-radius:8px;box-shadow:0 2px 4px rgba(0,0,0,0.1);min-width:150px;flex:1">';
        html += '<div style="font-weight:700;margin-bottom:8px">' + w.month + ' ' + w.week + '</div>';
        html += '<div style="font-size:12px;color:#666;margin-bottom:8px">' + w.period + '</div>';
        html += '<div style="background:#eee;height:20px;border-radius:10px;overflow:hidden;margin-bottom:8px">';
        html += '<div style="background:' + barColor + ';height:100%;width:' + barWidth + '%;transition:width 0.3s"></div></div>';
        html += '<div style="display:flex;justify-content:space-between;font-size:12px">';
        html += '<span>' + weekActual.toFixed(0) + '/' + weekTarget.toFixed(0) + '</span>';
        html += '<span style="font-weight:700;color:' + barColor + '">' + (weekPct*100).toFixed(0) + '%</span></div>';
        html += '</div>';
    });

    html += '</div>';

    document.getElementById('cefDetailContent').innerHTML = html;
}

function backToCEFDashboard() {
    document.getElementById('cefDashboard').classList.remove('hidden');
    document.getElementById('cefDetail').classList.add('hidden');
}

function renderCEFHeatmap() {
    let html = '<div class="section-title">All CEFs Weekly Performance Heatmap</div>';
    html += '<div class="table-scroll"><table><thead><tr><th>CEF</th><th>SNU</th><th>Indicator</th>';
    WEEKS.forEach(w => {
        html += '<th class="week-header month-' + w.month.toLowerCase().substring(0,3) + '">' + w.month + '<br>' + w.week + '</th>';
    });
    html += '<th>Overall</th></tr></thead><tbody>';

    dashboardData.forEach(item => {
        const cefClass = 'cef-' + item.cef.toLowerCase();
        html += '<tr class="' + cefClass + '"><td><strong>' + item.cef + '</strong></td><td>' + item.snu + '</td><td class="indicator">' + item.indicator.substring(0, 30) + '</td>';

        let cumActual = 0;
        let cumTarget = 0;

        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            cumActual += calc.actual;
            cumTarget += calc.target;
            const cumPct = cumTarget > 0 ? (cumActual / cumTarget) : 0;

            const color = cumPct >= 0.8 ? '#c8e6c9' : cumPct >= 0.5 ? '#ffe0b2' : '#ffcdd2';
            const textColor = cumPct >= 0.8 ? '#1b5e20' : cumPct >= 0.5 ? '#e65100' : '#b71c1c';
            html += '<td><div class="heatmap-cell" style="background:' + color + ';color:' + textColor + '">' + (cumPct*100).toFixed(0) + '%</div></td>';
        });

        const overallPct = cumTarget > 0 ? (cumActual / cumTarget) : 0;
        const color = overallPct >= 0.8 ? '#c8e6c9' : overallPct >= 0.5 ? '#ffe0b2' : '#ffcdd2';
        const textColor = overallPct >= 0.8 ? '#1b5e20' : overallPct >= 0.5 ? '#e65100' : '#b71c1c';
        html += '<td><div class="heatmap-cell" style="background:' + color + ';color:' + textColor + ';font-size:13px">' + (overallPct*100).toFixed(0) + '%</div></td></tr>';
    });

    html += '</tbody></table></div>';
    document.getElementById('cefHeatmap').innerHTML = html;
}
