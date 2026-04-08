'use client'

import { useState } from 'react'
import { Check, LogOut } from 'lucide-react'
import { Button } from "@/app/leagues/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import { Switch } from "@/app/leagues/components/ui/switch";
import { mockTeams } from '@/lib/features/leagues/data/mock'
import { toast } from 'sonner'

/**
 * TeamSettingsTab - Team configuration and preferences
 *
 * TODO: Backend Integration
 * - GET /api/teams/:teamId/settings - Fetch team settings
 * - PUT /api/teams/:teamId/name - Update team name
 * - PUT /api/teams/:teamId/privacy - Update privacy settings
 * - PUT /api/teams/:teamId/notifications - Update notification preferences
 * - POST /api/teams/:teamId/leave - Leave the league
 */
export function TeamSettingsTab() {
    const team = mockTeams[0]
    const [teamName, setTeamName] = useState(team.name)
    const [privacySettings, setPrivacySettings] = useState({
        showGradeDetails: false,
        hideWorthChanges: false,
    })
    const [notificationSettings, setNotificationSettings] = useState({
        tradeAlerts: true,
        gradeStatusUpdates: true,
        leaderboardMovement: true,
    })

    const handleSaveTeamName = () => {
        toast.success('Team name updated successfully!')
    }

    const handleLeaveLeague = () => {
        toast.success('Leave league request submitted.')
    }

    return (
        <div className="max-w-3xl space-y-6">
            {/* Rename Team */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900 flex items-center gap-2">
                        <span className="text-lg">Rename Team</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-6 py-6">
                    <div className="flex items-center gap-3">
                        <Input
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            className="h-12 flex-1 rounded-2xl border-slate-200 bg-white px-4 shadow-sm"
                            maxLength={30}
                        />
                        <Button onClick={handleSaveTeamName} className="rounded-full bg-[#458bd1] hover:bg-[#3b7fbe]">
                            <Check className="h-4 w-4 mr-2" />
                            Save
                        </Button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                        {teamName.length}/30 characters
                    </p>
                </CardContent>
            </Card>

            {/* Privacy */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900 flex items-center gap-2">
                        <span className="text-lg">Privacy</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium text-slate-900">Show my grade details to league</Label>
                            <p className="text-sm text-slate-500">
                                Other participants can see your individual grades
                            </p>
                        </div>
                        <Switch
                            checked={privacySettings.showGradeDetails}
                            onCheckedChange={(checked) =>
                                setPrivacySettings({ ...privacySettings, showGradeDetails: checked })
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium text-slate-900">Hide worth changes from non-roster users</Label>
                            <p className="text-sm text-slate-500">
                                Only your team sees your worth fluctuations
                            </p>
                        </div>
                        <Switch
                            checked={privacySettings.hideWorthChanges}
                            onCheckedChange={(checked) =>
                                setPrivacySettings({ ...privacySettings, hideWorthChanges: checked })
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Notification Preferences */}
            <Card className="rounded-[28px] border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
                <CardHeader className="border-b border-slate-200/80 px-6 py-5">
                    <CardTitle className="text-[1.35rem] tracking-[-0.03em] text-slate-900 flex items-center gap-2">
                        <span className="text-lg">Notification Preferences</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium text-slate-900">Trade alerts</Label>
                            <p className="text-sm text-slate-500">
                                Get notified about incoming trade offers
                            </p>
                        </div>
                        <Switch
                            checked={notificationSettings.tradeAlerts}
                            onCheckedChange={(checked) =>
                                setNotificationSettings({ ...notificationSettings, tradeAlerts: checked })
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium text-slate-900">Grade status updates</Label>
                            <p className="text-sm text-slate-500">
                                Notifications when grades are approved/rejected
                            </p>
                        </div>
                        <Switch
                            checked={notificationSettings.gradeStatusUpdates}
                            onCheckedChange={(checked) =>
                                setNotificationSettings({ ...notificationSettings, gradeStatusUpdates: checked })
                            }
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium text-slate-900">Leaderboard movement</Label>
                            <p className="text-sm text-slate-500">
                                Get notified when your rank changes
                            </p>
                        </div>
                        <Switch
                            checked={notificationSettings.leaderboardMovement}
                            onCheckedChange={(checked) =>
                                setNotificationSettings({ ...notificationSettings, leaderboardMovement: checked })
                            }
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Leave League */}
            <Button
                variant="destructive"
                className="w-auto rounded-full"
                onClick={handleLeaveLeague}
            >
                <LogOut className="h-4 w-4 mr-2" />
                Leave League
            </Button>
        </div>
    )
}
