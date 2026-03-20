import { useEffect, useState } from 'react'
import api from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

function DevicesPage() {
  const [loading, setLoading] = useState(true)
  const [devices, setDevices] = useState([])
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState('')
  const [error, setError] = useState('')

  const fetchDevices = async (currentSearch, currentRegion) => {
    setLoading(true)
    try {
      const params = {
        sortBy: 'lastOpenTime',
        sortDir: 'desc',
      }
      if (currentSearch.trim()) {
        params.search = currentSearch.trim()
      }
      if (currentRegion.trim()) {
        params.region = currentRegion.trim()
      }
      const response = await api.get('/api/device', { params })
      if (Array.isArray(response.data)) {
        setDevices(response.data)
        setError('')
        return
      }
      setDevices(Array.isArray(response.data?.content) ? response.data.content : [])
      setError('')
    } catch (err) {
      setDevices([])
      setError(err?.response?.data?.message || 'Devices could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchDevices(search, region)
    }, 250)
    return () => clearTimeout(timeout)
  }, [search, region])

  if (loading) {
    return <LoadingSpinner label="Loading devices..." />
  }

  return (
    <section className="space-y-4">
      {error && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      )}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 md:flex-row md:items-center">
        <input type="text" placeholder="Search by IMEI, model, OS, region, version" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-purple-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800" />

        <input
          type="text"
          placeholder="Filter by region"
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-purple-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/80">
            <tr>
              {['IMEI', 'Model', 'OS', 'Region', 'App Version', 'Last Open Time', 'Active'].map((head) => (
                <th key={head} className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {devices.map((device, index) => (
              <tr key={device.id || device.imei || index} className="border-t border-slate-200 dark:border-slate-700">
                <td className="px-4 py-3">{device.imei || '-'}</td>
                <td className="px-4 py-3">{device.model || '-'}</td>
                <td className="px-4 py-3">{device.os || '-'}</td>
                <td className="px-4 py-3">{device.region || '-'}</td>
                <td className="px-4 py-3">{device.appVersion || '-'}</td>
                <td className="px-4 py-3">{device.lastOpenTime || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${device.active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
                    {device.active ? 'Yes' : 'No'}
                  </span>
                </td>
              </tr>
            ))}
            {!devices.length && (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500 dark:text-slate-400" colSpan={7}>No devices found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default DevicesPage
