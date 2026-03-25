import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../services/api'
import { Mail, Send, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const ROLE_KEYS = ['client', 'agent', 'owner', 'admin']

export function AdminBulkEmail() {
  const { t } = useTranslation()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const [selectedRoles, setSelectedRoles] = useState(['client'])

  const sendMut = useMutation({
    mutationFn: (data) => adminApi.sendBulkEmail({ ...data, recipient_roles: selectedRoles }),
    onSuccess: (res) => { toast.success(res.data.message); reset() },
    onError: () => toast.error(t('admin.sendError')),
  })

  const toggleRole = (role) => {
    setSelectedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">{t('admin.bulkEmailTitle')}</h2>
      <div className="max-w-2xl">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-accent-100 flex items-center justify-center">
              <Mail size={22} className="text-accent-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{t('admin.bulkEmailSubtitle')}</h3>
              <p className="text-sm text-gray-500">{t('admin.bulkEmailDesc')}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(d => sendMut.mutate(d))} className="space-y-5">

            {/* Recipients */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('admin.recipients')}</label>
              <div className="flex flex-wrap gap-2">
                {ROLE_KEYS.map(role => (
                  <button key={role} type="button" onClick={() => toggleRole(role)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border-2 transition-all ${
                      selectedRoles.includes(role)
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}>
                    {t(`admin.roles.${role}`)}
                  </button>
                ))}
              </div>
              {selectedRoles.length === 0 && (
                <p className="text-red-500 text-xs mt-1">{t('admin.selectGroup')}</p>
              )}
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.subjectLabel')}</label>
              <input type="text" className={`input-field ${errors.subject ? 'border-red-400' : ''}`}
                placeholder={t('admin.subjectPlaceholder')}
                {...register('subject', { required: t('admin.subjectRequired') })} />
              {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject.message}</p>}
            </div>

            {/* Body */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('admin.bodyLabel')}</label>
              <textarea rows={8} className={`input-field resize-none ${errors.body ? 'border-red-400' : ''}`}
                placeholder={t('admin.bodyPlaceholder')}
                {...register('body', {
                  required: t('admin.bodyRequired'),
                  minLength: { value: 10, message: t('admin.bodyMinLength') }
                })} />
              {errors.body && <p className="text-red-500 text-xs mt-1">{errors.body.message}</p>}
            </div>

            <div className="flex items-center gap-3">
              <button type="submit" disabled={sendMut.isPending || selectedRoles.length === 0}
                className="btn-primary flex items-center gap-2">
                {sendMut.isPending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {t('admin.sendBtn')}
              </button>
              <p className="text-sm text-gray-400">
                {t('admin.sendingTo', { roles: selectedRoles.map(r => t(`admin.roles.${r}`)).join(', ') })}
              </p>
            </div>

          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminBulkEmail
