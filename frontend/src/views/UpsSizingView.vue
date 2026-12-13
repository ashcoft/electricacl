<script setup lang="ts">
import { computed } from 'vue'
import { workbookProject } from '../ups-sizing/data/workbook'
import {
  activeUnits,
  computeSizing,
  computeTotals,
  itemConnectedW,
  projectChecks,
  systemTotals,
} from '../ups-sizing/lib/sizing'
import { fmt, fmtMinutes } from '../ups-sizing/lib/format'

const project = workbookProject
const config = project.sizing

const totals = computed(() => computeTotals(project.systems))
const sizing = computed(() => computeSizing(totals.value, config))
const checks = computed(() => projectChecks(sizing.value, config))
const rows = computed(() =>
  project.systems.map((system) => ({ system, totals: systemTotals(system) })),
)
const items = computed(() => project.systems.flatMap((system) => system.items))
const failed = computed(() => checks.value.filter((check) => !check.ok).length)
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px">
    <div class="page-head">
      <div>
        <div class="eyebrow">Calculation 05 · DC UPS sizing</div>
        <h1>DC UPS sizing</h1>
        <p>
          {{ items.length }} loads · {{ project.systems.length }} systems ·
          {{ fmtMinutes(config.autonomyMin) }} autonomy · {{ config.nominalVoltage }} V nominal ·
          {{ config.cellModel }}
        </p>
      </div>
      <div class="spacer" />
      <span class="chip">{{ failed === 0 ? 'All checks pass' : `${failed} check(s) need attention` }}</span>
    </div>

    <div class="grid cols-4">
      <div class="card kpi">
        <div class="kpi-label">Required capacity</div>
        <div class="kpi-value"><b>{{ fmt(sizing.requiredAh, 1) }}</b><span>Ah</span></div>
        <div class="kpi-foot">governing section {{ sizing.governingIndex + 1 }} of {{ sizing.sections.length }}</div>
      </div>
      <div class="card kpi">
        <div class="kpi-label">Selected cell</div>
        <div class="kpi-value"><b>{{ config.selectedCellAh }}</b><span>Ah</span></div>
        <div class="kpi-foot">{{ fmt(sizing.headroomPct, 1) }}% headroom over duty</div>
      </div>
      <div class="card kpi">
        <div class="kpi-label">Design current</div>
        <div class="kpi-value"><b>{{ fmt(sizing.designCurrentA, 1) }}</b><span>A</span></div>
        <div class="kpi-foot">peak {{ fmt(sizing.peakCurrentA, 1) }} A · C-rate {{ fmt(sizing.cRate, 2) }}</div>
      </div>
      <div class="card kpi">
        <div class="kpi-label">End-cell voltage</div>
        <div class="kpi-value"><b>{{ fmt(sizing.endCellVoltage, 2) }}</b><span>V</span></div>
        <div class="kpi-foot">{{ sizing.cellsPerString }} cells per string · {{ config.strings }} string(s)</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="section-title">Sizing checks</div>
        <div class="spacer" />
        <span class="small muted">{{ checks.length - failed }}/{{ checks.length }} passing</span>
      </div>
      <div class="card-body">
        <div v-for="check in checks" :key="check.key" class="check">
          <span class="chip" :style="{ opacity: check.ok ? 1 : 0.7 }">{{ check.ok ? 'PASS' : 'FAIL' }}</span>
          <div>
            <div>{{ check.label }}</div>
            <div class="small muted">{{ check.detail }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="section-title">Systems</div>
      </div>
      <div class="table-wrap">
        <table class="grid-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th class="num">Loads</th>
              <th class="num">Connected W</th>
              <th class="num">BOC W</th>
              <th class="num">CONT W</th>
              <th class="num">EOD W</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.system.id">
              <td class="mono">{{ row.system.code }}</td>
              <td class="strong">{{ row.system.name }}</td>
              <td class="num">{{ row.totals.items }}</td>
              <td class="num">{{ fmt(row.totals.connectedW, 0) }}</td>
              <td class="num">{{ fmt(row.totals.bocW, 0) }}</td>
              <td class="num">{{ fmt(row.totals.contW, 0) }}</td>
              <td class="num">{{ fmt(row.totals.eodW, 0) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2">Total</td>
              <td class="num">{{ totals.items }}</td>
              <td class="num">{{ fmt(totals.connectedW, 0) }}</td>
              <td class="num">{{ fmt(totals.bocW, 0) }}</td>
              <td class="num">{{ fmt(totals.contW, 0) }}</td>
              <td class="num">{{ fmt(totals.eodW, 0) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="section-title">Load register</div>
        <div class="spacer" />
        <span class="small muted">BOC · continuous · end of discharge</span>
      </div>
      <div class="table-wrap">
        <table class="grid-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Description</th>
              <th class="num">Qty</th>
              <th class="num">W</th>
              <th class="num">BOC</th>
              <th class="num">CONT</th>
              <th class="num">EOD</th>
              <th class="num">Connected W</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td class="mono">{{ item.code }}</td>
              <td>{{ item.description }}</td>
              <td class="num">{{ item.qty }}</td>
              <td class="num">{{ fmt(item.watt, 0) }}</td>
              <td class="num">{{ activeUnits(item, 'boc') }}</td>
              <td class="num">{{ activeUnits(item, 'cont') }}</td>
              <td class="num">{{ activeUnits(item, 'eod') }}</td>
              <td class="num">{{ fmt(itemConnectedW(item), 0) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
