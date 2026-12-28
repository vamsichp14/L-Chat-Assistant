import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Users, Layers, AlertCircle } from 'lucide-react';
import { getDashboardStats, mockUsers } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const stats = getDashboardStats();

  const expiringUsers = mockUsers.filter((user) =>
    user.licenses.some((license) => license.status === 'expiring')
  );

  const handleExpiringLicenseClick = (userId: string) => {
    navigate(`/users?userId=${userId}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('dashboard.last30Days')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.totalLicenses')}
            </CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalLicenses}</div>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.expiringLicenses')}
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{stats.expiringLicenses}</div>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.profilesSummary')}
            </CardTitle>
            <Layers className="h-4 w-4 text-info" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.profilesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.featuresCount} features
            </p>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('dashboard.activeUsers')}
            </CardTitle>
            <Users className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{stats.activeUsers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Licenses List */}
      {expiringUsers.length > 0 && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              {t('dashboard.expiringLicenses')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expiringUsers.map((user) => {
                const expiringLicense = user.licenses.find(
                  (license) => license.status === 'expiring'
                );
                return (
                  <div
                    key={user.id}
                    onClick={() => handleExpiringLicenseClick(user.id)}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="bg-warning-light text-warning-foreground border-warning">
                        {expiringLicense?.expirationDate}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
