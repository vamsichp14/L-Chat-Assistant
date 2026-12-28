import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDataStore, MockedFeature } from '@/stores/dataStore';
import { toast } from '@/hooks/use-toast';
import { ChevronRight } from 'lucide-react';

interface FeatureAssociationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableRoles: { id: string; name: string }[];
  onSave: (featureId: string, roleId: string, version: string, accessLevel: string) => void;
}

export function FeatureAssociationDialog({
  open,
  onOpenChange,
  availableRoles,
  onSave,
}: FeatureAssociationDialogProps) {
  const { t } = useTranslation();
  const features = useDataStore((state) => state.features);
  const [selectedFeature, setSelectedFeature] = useState<MockedFeature | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedVersion, setSelectedVersion] = useState('');
  const [selectedAccessLevel, setSelectedAccessLevel] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Only show parent features (no parentId)
  const parentFeatures = features.filter((f) => !f.parentId);
  const filteredFeatures = parentFeatures.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFeatureChange = (featureId: string) => {
    const feature = filteredFeatures.find((f) => f.id === featureId);
    setSelectedFeature(feature || null);
    if (feature) {
      setSelectedVersion(feature.versions[0] || '');
      setSelectedAccessLevel(feature.accessLevels[0] || '');
    }
  };

  const handleSave = () => {
    if (!selectedFeature || !selectedRole || !selectedVersion || !selectedAccessLevel) {
      toast({
        title: t('common.error'),
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    onSave(selectedFeature.id, selectedRole, selectedVersion, selectedAccessLevel);
    onOpenChange(false);
    toast({
      title: t('common.save'),
      description: 'Feature associated successfully',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-card">
        <DialogHeader>
          <DialogTitle>Associate Feature</DialogTitle>
          <DialogDescription>
            Select a feature and configure its access for a role
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Parent Feature *</Label>
            <Input
              placeholder="Search features..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-2"
            />
            <Select value={selectedFeature?.id || ''} onValueChange={handleFeatureChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select parent feature" />
              </SelectTrigger>
              <SelectContent>
                {filteredFeatures.map((feature) => (
                  <SelectItem key={feature.id} value={feature.id}>
                    {feature.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Role *</Label>
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {availableRoles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedFeature && (
            <>
              <div className="space-y-2">
                <Label>Version *</Label>
                <Select value={selectedVersion} onValueChange={setSelectedVersion}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select version" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedFeature.versions.map((version) => (
                      <SelectItem key={version} value={version}>
                        {version}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Access Level *</Label>
                <Select value={selectedAccessLevel} onValueChange={setSelectedAccessLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select access level" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedFeature.accessLevels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave}>{t('common.save')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
