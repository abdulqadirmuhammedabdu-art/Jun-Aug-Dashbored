// Admin Panel - Full editing access
function initAdmin() {
    document.getElementById('adminPanel').classList.remove('hidden');
    document.getElementById('loginPanel').classList.add('hidden');
    document.getElementById('cefView').classList.add('hidden');
    renderAdminMaster();
    renderAdminBacklog();
    renderAdminSNU();
    renderAdminScorecards();
    renderAdminHeatmap();
}

function logout() {
    currentUser = null;
    isAdmin = false;
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('cefView').classList.add('hidden');
    document.getElementById('loginPanel').classList.remove('hidden');
}

function showAdminTab(tabId) {
    document.querySelectorAll('.admin-tab-content').forEach(t => t.classList.add('hidden'));
    document.getElementById(tabId).classList.remove('hidden');
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function renderAdminMaster() {
    const filterSNU = document.getElementById('adminFilterSNU').value;
    const filterCEF = document.getElementById('adminFilterCEF').value;
    const search = document.getElementById('adminSearch').value.toLowerCase();

    let filtered = dashboardData.filter(d => {
        if (filterSNU !== 'all' && d.snu !== filterSNU) return false;
        if (filterCEF !== 'all' && d.cef !== filterCEF) return false;
        if (search && !d.indicator.toLowerCase().includes(search)) return false;
        return true;
    });

    let html = '<div class="table-scroll"><table><thead><tr>';
    html += '<th>Indicator</th><th>SNU</th><th>CEF</th><th>Share</th><th>Annual</th><th>So Far</th><th>Remaining</th>';
    WEEKS.forEach(w => {
        html += '<th class="week-header month-' + w.month.toLowerCase().substring(0,3) + '">' + w.week + '<br><small>' + w.period + '</small></th>';
        html += '<th>Actual</th><th>Backlog</th><th>Assign To</th>';
    });
    html += '<th>Cum Actual</th><th>Cum Target</th><th>Cum %</th><th>Status</th>';
    html += '</tr></thead><tbody>';

    filtered.forEach(item => {
        const cefClass = 'cef-' + item.cef.toLowerCase();
        html += '<tr class="' + cefClass + '">';
        html += '<td class="indicator">' + item.indicator + '</td>';
        html += '<td class="snu">' + item.snu + '</td>';
        html += '<td class="cef">' + item.cef + '</td>';
        html += '<td>' + (item.share * 100).toFixed(0) + '%</td>';
        html += '<td>' + (item.annual_plan || 0) + '</td>';
        html += '<td>' + (item.so_far || 0) + '</td>';
        html += '<td>' + (item.remaining || 0) + '</td>';

        let cumActual = 0;
        let cumTarget = 0;

        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            const weekKey = w.month + '_' + w.week;

            html += '<td class="target">' + calc.target.toFixed(1) + '</td>';
            html += '<td><input type="number" class="input-cell" value="' + (item.weeks[weekKey].actual || '') + '" ';
            html += 'onchange="updateActual('' + item.id + '', '' + weekKey + '', this.value)" min="0" step="1"></td>';
            html += '<td class="' + (calc.backlog > 0 ? 'backlog' : '') + '">' + calc.backlog.toFixed(1) + '</td>';
            html += '<td><select class="select-cell" onchange="updateAssignTo('' + item.id + '', '' + weekKey + '', this.value)">';
            html += '<option value="">--</option>';
            ALL_CEF_NAMES.forEach(name => {
                html += '<option value="' + name + '" ' + (item.weeks[weekKey].assign_to === name ? 'selected' : '') + '>' + name + '</option>';
            });
            html += '</select></td>';

            cumActual += calc.actual;
            cumTarget += calc.target;
        });

        const cumPct = cumTarget > 0 ? (cumActual / cumTarget) : 0;
        const statusClass = getStatusClass(cumPct);

        html += '<td class="actual">' + cumActual.toFixed(0) + '</td>';
        html += '<td class="target">' + cumTarget.toFixed(1) + '</td>';
        html += '<td class="' + statusClass + '">' + (cumPct * 100).toFixed(0) + '%</td>';
        html += '<td class="' + statusClass + '">' + getStatusText(cumPct) + '</td>';
        html += '</tr>';
    });

    html += '</tbody></table></div>';
    document.getElementById('adminMasterTable').innerHTML = html;
}

function renderAdminBacklog() {
    let backlogs = [];
    dashboardData.forEach(item => {
        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            if (calc.backlog > 0) {
                backlogs.push({ item, week: w, weekIndex: wIdx, target: calc.target, actual: calc.actual, backlog: calc.backlog });
            }
        });
    });

    if (backlogs.length === 0) {
        document.getElementById('adminBacklogPanel').innerHTML = '<div class="panel"><h3>✅ No Active Backlog</h3><p>All CEFs are meeting or exceeding their weekly targets.</p></div>';
        return;
    }

    let html = '<div class="panel"><h3>🚨 Active Backlog Items (' + backlogs.length + ')</h3>';
    backlogs.forEach(b => {
        html += '<div class="backlog-item">';
        html += '<span class="backlog-badge">' + b.backlog.toFixed(1) + '</span>';
        html += '<span><strong>' + b.item.indicator + '</strong></span>';
        html += '<span>' + b.item.snu + ' → ' + b.item.cef + '</span>';
        html += '<span>' + b.week.month + ' ' + b.week.week + '</span>';
        html += '<span>Target: ' + b.target.toFixed(1) + ' | Actual: ' + b.actual + '</span>';
        html += '<select onchange="updateAssignTo('' + b.item.id + '', '' + b.week.month + '_' + b.week.week + '', this.value)">';
        html += '<option value="">Assign to...</option>';
        html += '<option value="' + b.item.cef + '" ' + (b.item.weeks[b.week.month + '_' + b.week.week].assign_to === b.item.cef ? 'selected' : '') + '>' + b.item.cef + ' (Same CEF)</option>';

        const otherCEFs = CEFS[b.item.snu].filter(c => c.name !== b.item.cef);
        otherCEFs.forEach(c => {
            html += '<option value="' + c.name + '">' + c.name + '</option>';
        });
        html += '</select></div>';
    });
    html += '</div>';
    document.getElementById('adminBacklogPanel').innerHTML = html;
}

function renderAdminSNU() {
    const snus = ['Mizan Aman', 'Tepi', 'Bonga'];
    let html = '';

    snus.forEach(snu => {
        html += '<div class="section-title">' + snu + '</div>';
        html += '<div class="table-scroll"><table><thead><tr><th>Indicator</th><th>Annual</th><th>Acc Target</th>';
        const cefs = CEFS[snu];
        cefs.forEach(c => {
            html += '<th>' + c.name + ' Target</th><th>' + c.name + ' Actual</th><th>' + c.name + ' %</th>';
        });
        html += '<th>SNU Total</th><th>SNU %</th><th>Gap</th></tr></thead><tbody>';

        const snuIndicators = [...new Set(dashboardData.filter(d => d.snu === snu).map(d => d.indicator))];

        snuIndicators.forEach(ind => {
            const indData = dashboardData.filter(d => d.snu === snu && d.indicator === ind);
            const annual = indData[0]?.annual_plan || 0;
            const totalAcc = indData[0]?.total_acc_target || 0;

            html += '<tr><td class="indicator">' + ind + '</td><td>' + annual + '</td><td>' + totalAcc.toFixed(1) + '</td>';

            let snuActual = 0;
            cefs.forEach(c => {
                const cefData = indData.find(d => d.cef === c.name);
                let cefActual = 0;
                let cefTarget = 0;
                if (cefData) {
                    WEEKS.forEach((w, wIdx) => {
                        const calc = calculateWeekData(cefData, wIdx);
                        cefActual += calc.actual;
                        cefTarget += calc.target;
                    });
                }
                snuActual += cefActual;
                const cefPct = cefTarget > 0 ? (cefActual / cefTarget) : 0;
                html += '<td>' + cefTarget.toFixed(1) + '</td><td class="actual">' + cefActual.toFixed(0) + '</td><td class="' + getStatusClass(cefPct) + '">' + (cefPct*100).toFixed(0) + '%</td>';
            });

            const snuPct = totalAcc > 0 ? (snuActual / totalAcc) : 0;
            const gap = totalAcc - snuActual;

            html += '<td class="actual">' + snuActual.toFixed(0) + '</td>';
            html += '<td class="' + getStatusClass(snuPct) + '">' + (snuPct*100).toFixed(0) + '%</td>';
            html += '<td class="' + (gap > 0 ? 'variance-negative' : 'variance-positive') + '">' + gap.toFixed(1) + '</td></tr>';
        });

        html += '</tbody></table></div>';
    });

    document.getElementById('adminSNUPanel').innerHTML = html;
}

function renderAdminScorecards() {
    let html = '<div class="scorecard-grid">';
    ALL_CEF_NAMES.forEach(cefName => {
        const cefData = dashboardData.filter(d => d.cef === cefName);
        if (cefData.length === 0) return;

        const snu = cefData[0].snu;
        const share = cefData[0].share;
        const color = getCefColor(cefName);

        let totalActual = 0;
        let totalTarget = 0;
        let indicatorsHtml = '';

        cefData.forEach(item => {
            let indActual = 0;
            let indTarget = 0;
            WEEKS.forEach((w, wIdx) => {
                const calc = calculateWeekData(item, wIdx);
                indActual += calc.actual;
                indTarget += calc.target;
            });
            totalActual += indActual;
            totalTarget += indTarget;

            const indPct = indTarget > 0 ? (indActual / indTarget) : 0;
            const status = indPct >= 0.8 ? '✅' : indPct >= 0.5 ? '⚠️' : '🔴';
            indicatorsHtml += '<div class="scorecard-stat"><span>' + item.indicator.substring(0, 35) + '</span><span>' + status + ' ' + (indPct*100).toFixed(0) + '%</span></div>';
        });

        const overallPct = totalTarget > 0 ? (totalActual / totalTarget) : 0;

        html += '<div class="scorecard">';
        html += '<div class="scorecard-header" style="background: ' + color + '">';
        html += cefName + ' <span style="opacity:0.8;font-size:13px">| ' + snu + ' | ' + (share*100).toFixed(0) + '%</span>';
        html += '</div>';
        html += '<div class="scorecard-body">';
        html += '<div class="scorecard-stat" style="font-size:18px;font-weight:700;color:' + color + '">';
        html += '<span>Overall</span><span>' + (overallPct*100).toFixed(1) + '%</span></div>';
        html += '<div class="scorecard-stat"><span>Status</span><span class="' + getStatusClass(overallPct) + '">' + getStatusText(overallPct) + '</span></div>';
        html += '<div class="scorecard-stat"><span>Actual</span><span class="actual">' + totalActual.toFixed(0) + '</span></div>';
        html += '<div class="scorecard-stat"><span>Target</span><span class="target">' + totalTarget.toFixed(1) + '</span></div>';
        html += '<hr style="margin:10px 0">';
        html += indicatorsHtml;
        html += '</div></div>';
    });
    html += '</div>';
    document.getElementById('adminScorecards').innerHTML = html;
}

function renderAdminHeatmap() {
    let html = '<div class="section-title">CEF Weekly Performance Heatmap (Cumulative %)</div>';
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
    document.getElementById('adminHeatmap').innerHTML = html;
}

function updateActual(itemId, weekKey, value) {
    const item = dashboardData.find(d => d.id === itemId);
    if (item) {
        item.weeks[weekKey].actual = parseFloat(value) || 0;
        renderAdminMaster();
        renderAdminBacklog();
        clearTimeout(window.saveTimeout);
        window.saveTimeout = setTimeout(() => saveData(), 2000);
    }
}

function updateAssignTo(itemId, weekKey, value) {
    const item = dashboardData.find(d => d.id === itemId);
    if (item) {
        item.weeks[weekKey].assign_to = value;
        renderAdminMaster();
        renderAdminBacklog();
        clearTimeout(window.saveTimeout);
        window.saveTimeout = setTimeout(() => saveData(), 2000);
    }
}

function autoAssignBacklog() {
    dashboardData.forEach(item => {
        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            const weekKey = w.month + '_' + w.week;
            if (calc.backlog > 0 && !item.weeks[weekKey].assign_to) {
                item.weeks[weekKey].assign_to = item.cef;
            }
        });
    });
    saveData();
    renderAdminMaster();
    renderAdminBacklog();
    showToast('Backlog auto-assigned!');
}

function exportToFile() {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fy26_dashboard_data_' + new Date().toISOString().split('T')[0] + '.json';
    a.click();
    showToast('Data exported!');
}

function importFromFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = event => {
            if (importData(event.target.result)) {
                renderAdminMaster();
                renderAdminBacklog();
                showToast('Data imported successfully!');
            } else {
                showToast('Import failed!');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function exportToExcel() {
    let csv = 'Indicator,SNU,CEF,Share,Annual Plan,So Far,Remaining,Total Acc Target,CEF Acc Target,';
    WEEKS.forEach(w => {
        csv += w.month + '_' + w.week + '_Target,' + w.month + '_' + w.week + '_Actual,' + w.month + '_' + w.week + '_Backlog,' + w.month + '_' + w.week + '_AssignTo,';
    });
    csv += 'Cum Actual,Cum Target,Cum %,Status\n';

    dashboardData.forEach(item => {
        csv += '"' + item.indicator + '",' + item.snu + ',' + item.cef + ',' + item.share + ',' + item.annual_plan + ',' + item.so_far + ',' + item.remaining + ',' + item.total_acc_target + ',' + item.cef_acc_target + ',';

        let cumActual = 0;
        let cumTarget = 0;
        WEEKS.forEach((w, wIdx) => {
            const calc = calculateWeekData(item, wIdx);
            const weekKey = w.month + '_' + w.week;
            csv += calc.target.toFixed(1) + ',' + calc.actual + ',' + calc.backlog.toFixed(1) + ',' + (item.weeks[weekKey].assign_to || '') + ',';
            cumActual += calc.actual;
            cumTarget += calc.target;
        });

        const cumPct = cumTarget > 0 ? (cumActual / cumTarget) : 0;
        csv += cumActual.toFixed(0) + ',' + cumTarget.toFixed(1) + ',' + (cumPct*100).toFixed(1) + '%,' + getStatusText(cumPct) + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FY26_CEF_Dashboard_' + new Date().toISOString().split('T')[0] + '.csv';
    a.click();
    showToast('Excel exported!');
}
