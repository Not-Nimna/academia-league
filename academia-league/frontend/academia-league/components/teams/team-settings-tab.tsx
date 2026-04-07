'use client'

import { useState } from 'react'
import { Check, LogOut } from 'lucide-react'
import { Button } from '@/lib/features/leagues/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/lib/features/leagues/components/card'
import { Input } from '@/lib/features/leagues/components/input'
import { Label } from '@/lib/features/leagues/components/label'
import { Switch } from '@/lib/features/leagues/components/switch'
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
        <div className="max-w-2xl space-y-6">
            {/* Rename Team */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <span className="text-lg">Rename Team</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-3">
                        <Input
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            className="flex-1"
                            maxLength={30}
                        />
                        <Button onClick={handleSaveTeamName} className="bg-green-600 hover:bg-green-700">
                            <Check className="h-4 w-4 mr-2" />
                            Save
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                        {teamName.length}/30 characters
                    </p>
                </CardContent>
            </Card>

            {/* Privacy */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <span className="text-lg">Privacy</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium">Show my grade details to league</Label>
                            <p className="text-sm text-muted-foreground">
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
                            <Label className="font-medium">Hide worth changes from non-roster users</Label>
                            <p className="text-sm text-muted-foreground">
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
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                        <span className="text-lg">Notification Preferences</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label className="font-medium">Trade alerts</Label>
                            <p className="text-sm text-muted-foreground">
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
                            <Label className="font-medium">Grade status updates</Label>
                            <p className="text-sm text-muted-foreground">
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
                            <Label className="font-medium">Leaderboard movement</Label>
                            <p className="text-sm text-muted-foreground">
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
                className="w-auto"
                onClick={handleLeaveLeague}
            >
                <LogOut className="h-4 w-4 mr-2" />
                Leave League
            </Button>
        </div>
    )
}
