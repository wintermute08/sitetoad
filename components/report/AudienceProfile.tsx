'use client'

import { AudienceProfile as AudienceProfileType } from '@/types'

interface Props {
  profile: AudienceProfileType
}

function Tag({ label }: { label: string }) {
  return (
    <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full border border-blue-100">
      {label}
    </span>
  )
}

export function AudienceProfile({ profile }: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Age Range</div>
          <div className="font-semibold text-gray-900">{profile.ageRange}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Best Device</div>
          <div className="font-semibold text-gray-900">{profile.deviceRecommendation}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:col-span-2">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Best Time to Run</div>
          <div className="font-semibold text-gray-900">{profile.bestTimeToRun}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-3">Top Locations</h4>
        <div className="flex flex-wrap gap-2">
          {profile.topLocations.map((loc) => (
            <Tag key={loc} label={`📍 ${loc}`} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Interests</h4>
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((interest) => (
              <Tag key={interest} label={interest} />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Behaviors</h4>
          <div className="flex flex-wrap gap-2">
            {profile.behaviors.map((behavior) => (
              <span
                key={behavior}
                className="inline-block px-3 py-1 bg-purple-50 text-purple-700 text-sm rounded-full border border-purple-100"
              >
                {behavior}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
