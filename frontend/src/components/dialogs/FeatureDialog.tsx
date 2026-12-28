import { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { AccessLevel, Feature, FeatureVersion, RootFeatureData } from '@/models/apimodel';

interface FeatureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature?: RootFeatureData | null;
  parentId?: string | null;
  parentFeature?: RootFeatureData | null;
  onSave: (feature: Partial<Feature>, parent?: Feature | null) => void;
}

export function FeatureDialog({ open, onOpenChange, feature, parentFeature, onSave }: FeatureDialogProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [stringId, setStringId] = useState('');
  const [description, setDescription] = useState('');
  const [versions, setVersions] = useState<FeatureVersion[]>([]);
  const [versionInput, setVersionInput] = useState('');
  const [accessLevels, setAccessLevels] = useState<AccessLevel[]>([]);
  const [accessLevelInput, setAccessLevelInput] = useState('');

  const isChildFeature = !!parentFeature;

  // Populate when feature changes
  useEffect(() => {
    if (feature && typeof feature.feature !== "string") {
      setName(feature.feature?.name || "");
      setId(feature?.feature.id);
      setStringId(feature?.feature.stringId || '');
      setVersions(feature?.feature.featureVersion || []);
      setAccessLevels(feature?.feature.accessLevel || []);
      setDescription(feature?.feature.description || "");
    } else if (isChildFeature && parentFeature) {
      // For child features, inherit access levels from parent/root
      setName('');
      setId('');
      setStringId('')
      setDescription('');
      setVersions([]);
      setAccessLevels(typeof parentFeature?.feature !== "string" ? parentFeature.feature.accessLevel : []);
    } else {
      // For root features, start with "Disabled" by default
      setName('');
      setId('');
      setStringId('')
      setDescription('');
      setVersions([]);
      setAccessLevels([]);
    }
  }, [feature, open, isChildFeature, parentFeature]);

  const MAX_DESCRIPTION_LENGTH = 1000;

  const addVersion = () => {
    if (versionInput.trim() && !versions.find(version => version.version === versionInput.trim())) {
      setVersions([...versions, {featureVersion: versionInput.trim() }]);
      setVersionInput('');
    }
  };

  const removeVersion = (version: FeatureVersion) => {
    setVersions(versions.filter(v => v.featureVersion !== version.featureVersion));
  };

  const addAccessLevel = () => {
    if (accessLevelInput.trim() && !accessLevels.find(accessLevel => accessLevel.accessLevelName === accessLevelInput.trim())) {
      setAccessLevels([...accessLevels,{ accessLevelName: accessLevelInput.trim()}]);
      setAccessLevelInput('');
    }
  };

  const removeAccessLevel = (level: AccessLevel) => {
    // Prevent removal of "Disabled" access level
    if (level.accessLevelName === 'Disabled') {
      toast({
        title: 'Cannot Remove',
        description: '"Disabled" is a mandatory access level and cannot be removed.',
        variant: 'destructive',
      });
      return;
    }
    setAccessLevels(accessLevels.filter(l => l.accessLevelName !== level.accessLevelName));
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: t('common.error'),
        description: 'Feature name are required',
        variant: 'destructive',
      });
      return;
    }

    const featureData = {
      id: typeof feature?.feature !== "string" ? feature?.feature.id : id,
      name,
      stringId,
      description,
      featureVersion: versions.length > 0 ? versions : [],
      accessLevel: accessLevels.length > 0 ? accessLevels : [],
      assignedProfiles: feature?.assignedProfiles || 0,
      children: typeof feature?.feature !== "string" ? feature?.feature.children : [],
    };

    onSave(featureData, parentFeature);
    onOpenChange(false);
    toast({
      title: t('common.save'),
      description: feature ? 'Feature updated successfully' : 'Feature created successfully',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {feature ? t('common.edit') : parentFeature ? t('features.addChild') : t('features.addRoot')}
          </DialogTitle>
          <DialogDescription>
            {feature ? 'Edit feature details' : parentFeature ? 'Add a child feature' : 'Add a new root feature'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Feature Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter feature name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="id">Feature ID *</Label>
            <Input
              id="stringId"
              value={stringId}
              onChange={(e) => setStringId(e.target.value)}
              placeholder="e.g., FEAT-001"
              disabled={!!feature}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Description</Label>
              <span
                className={`text-sm ${description.length >= MAX_DESCRIPTION_LENGTH
                    ? "text-red-500"
                    : "text-muted-foreground"
                  }`}
              >
                {description.length} / {MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter feature description"
              maxLength={MAX_DESCRIPTION_LENGTH}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Versions</Label>
            <div className="flex gap-2">
              <Input
                value={versionInput}
                onChange={(e) => setVersionInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVersion())}
                placeholder="e.g., 1.0, 2.0"
              />
              <Button type="button" onClick={addVersion} variant="secondary">Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {versions.map((version) => (
                <Badge key={version.id} variant="secondary" className="gap-1">
                  {version.featureVersion}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => removeVersion(version)}
                  />
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Access Levels</Label>
            {isChildFeature && (
              <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded-md border border-border">
                ℹ️ Access levels are inherited from the root feature and cannot be modified for child features.
              </p>
            )}
            <div className="flex gap-2">
              <Input
                value={accessLevelInput}
                onChange={(e) => setAccessLevelInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAccessLevel())}
                placeholder="e.g., Basic, Premium"
                disabled={isChildFeature}
              />
              <Button 
                type="button" 
                onClick={addAccessLevel} 
                variant="secondary"
                disabled={isChildFeature}
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {accessLevels.map((level) => (
                <Badge key={level.id} variant="outline" className="gap-1">
                  {level.accessLevelName}
                  {!isChildFeature && level.accessLevelName !== 'Disabled' && (
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeAccessLevel(level)}
                    />
                  )}
                </Badge>
              ))}
            </div>
          </div>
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
