import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronsUpDown } from 'lucide-react';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { Group, User } from '@/models/usermodel';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

type LanguageOption = 'en' | 'de';
type GdprStatusOption = 'PENDING' | 'ACCEPTED' | 'EXEMPTED';

interface UserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  availableGroups: Group[];
  onSave: (user: Partial<User>) => Promise<void> | void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const resolveLanguage = (value?: string | null): LanguageOption => {
  return value === 'de' ? 'de' : 'en';
};

const resolveGdprStatus = (
  value?: string | null
): GdprStatusOption => {
  if (value === 'ACCEPTED' || value === 'EXEMPTED') {
    return value;
  }
  return 'PENDING';
};

export function UserDialog({
  open,
  onOpenChange,
  user,
  availableGroups,
  onSave,
}: UserDialogProps) {
  const { t } = useTranslation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [language, setLanguage] = useState<LanguageOption>('en');
  const [gdprStatus, setGdprStatus] = useState<GdprStatusOption>('PENDING');
  const [gdprComments, setGdprComments] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [groupPopoverOpen, setGroupPopoverOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const groupOptions = useMemo(
    () =>
      availableGroups.map((group) => ({
        id:
          group.id !== undefined && group.id !== null
            ? group.id.toString()
            : group['@id'] ?? group.name,
        name: group.name,
        group,
      })),
    [availableGroups]
  );

  const resetForm = useCallback(() => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setCompany('');
    setContactPerson('');
    setLanguage('en');
    setGdprStatus('PENDING');
    setGdprComments('');
    setDeliveryNote('');
    setSelectedGroupId('');
  }, []);

  useEffect(() => {
    if (open) {
      setFirstName(user?.firstName ?? '');
      setLastName(user?.lastName ?? '');
      setEmail(user?.email ?? '');
      setCompany(user?.company ?? '');
      setContactPerson(user?.contact ?? '');
      setLanguage(resolveLanguage(user?.local));
      setGdprStatus(resolveGdprStatus(
        (user as any)?.gdprConsentStatus ?? user?.gdprConsent?.status
      ));
      setGdprComments(
        (user as any)?.gdprConsentComments ??
        (typeof user?.gdprConsent?.comments === 'string'
          ? user?.gdprConsent?.comments ?? ''
          : ''
        )
      );
      setDeliveryNote(user?.deliveryNote ?? '');
      setSelectedGroupId(
        user?.group && user.group.id !== undefined && user.group.id !== null
          ? user.group.id.toString()
          : ''
      );
    } else {
      resetForm();
    }
  }, [open, user?.id, resetForm]);

  const selectedGroupLabel = useMemo(() => {
    if (!selectedGroupId) {
      return user?.group?.name ?? 'Select user group...';
    }
    return (
      groupOptions.find((option) => option.id === selectedGroupId)?.name ??
      user?.group?.name ??
      'Select user group...'
    );
  }, [selectedGroupId, groupOptions, user?.group?.name]);

  const isEmailValid = useMemo(() => {
    const value = email.trim();
    if (!value) return false;
    return EMAIL_REGEX.test(value);
  }, [email]);

  const isSaveDisabled =
    !firstName.trim() ||
    !lastName.trim() ||
    !isEmailValid ||
    !selectedGroupId ||
    isSaving;

  const buildGroupPayload = (): Group | undefined => {
    if (!selectedGroupId) {
      return user?.group ?? undefined;
    }
    // Resolve strictly from the selected option. Never fall back to the
    // original user.group once a group has been selected, otherwise the old
    // group would be re-sent and the change silently lost.
    const selectedOption = groupOptions.find((option) => option.id === selectedGroupId);
    const raw = selectedOption?.group;
    if (!raw || !Number.isFinite(Number(raw.id))) return undefined;
    // Send only the fields needed to reference an existing Group.
    // Do not include @id, parent, children, users, or other
    // response-only / recursive fields.
    return {
      id: raw.id,
      name: raw.name,
      enabled: raw.enabled ?? true,
    } as Group;
  };

  const handleSave = async () => {
    if (isSaveDisabled) {
      toast({
        title: t('common.error'),
        description: 'Please complete all required fields with valid values.',
        variant: 'destructive',
      });
      return;
    }

    const groupPayload = buildGroupPayload();
    if (!groupPayload) {
      toast({
        title: t('common.error'),
        description:
          'The selected User Group could not be resolved. Please reselect the User Group and try again.',
        variant: 'destructive',
      });
      return;
    }

    const payload: User = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      company: company.trim(),
      contact: contactPerson.trim(),
      local: language,
      deliveryNote: deliveryNote.trim(),
      group: groupPayload,
      userName: user?.userName ?? undefined,
      password: user?.password ?? undefined,
      gdprConsent: (() => {
        if (!user?.gdprConsent) {
          return {
            status: gdprStatus,
            comments: gdprComments,
          };
        }
        return {
          id: user.gdprConsent.id,
          status: gdprStatus,
          comments: gdprComments,
        };
      })(),
      licenses: user?.licenses ?? [],
      hardwareIds: user?.hardwareIds ?? [],
      id: user?.id,
      versionTime: user?.versionTime ?? undefined,
      enabled: user?.enabled ?? true,
      clientId: user?.clientId ?? '',
      securityToken: user?.securityToken ?? null,
    };

    try {
      setIsSaving(true);
      await onSave(payload);
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      const detail =
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        error?.message ??
        'Failed to save user. Please try again.';
      toast({
        title: t('common.error'),
        description: detail,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!isSaving) onOpenChange(value); }}>
      <DialogContent className="sm:max-w-[540px] bg-card">
        <DialogHeader>
          <DialogTitle>{user ? t('common.edit') : t('common.add')} User</DialogTitle>
          <DialogDescription>
            {user ? 'Edit user details' : 'Add a new user to the system'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter first name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter last name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Enter company"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactPerson">Contact Person</Label>
              <Input
                id="contactPerson"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Enter contact person"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={language} onValueChange={(value: LanguageOption) => setLanguage(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="userGroup">User Group *</Label>
            <Popover open={groupPopoverOpen} onOpenChange={setGroupPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={groupPopoverOpen}
                  className="w-full justify-between"
                >
                  {selectedGroupLabel}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="p-0"
                style={{ width: 'var(--radix-popover-trigger-width)' }}
                align="start"
                side="bottom"
                sideOffset={4}
                collisionPadding={8}
              >
                <Command>
                  <CommandInput placeholder="Search user group..." />
                  <CommandList>
                    <CommandEmpty>No user group found.</CommandEmpty>
                    <CommandGroup>
                      {groupOptions.map((option) => (
                        <CommandItem
                          key={option.id}
                          value={option.name}
                          onSelect={() => {
                            setSelectedGroupId(option.id);
                            setGroupPopoverOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              selectedGroupId === option.id ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                          {option.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deliveryNote">Delivery Note</Label>
              <Input
                id="deliveryNote"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="Enter delivery note"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gdprStatus">GDPR Consent</Label>
              <Select value={gdprStatus} onValueChange={(value: GdprStatusOption) => setGdprStatus(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select GDPR status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="ACCEPTED">Accepted</SelectItem>
                  <SelectItem value="EXEMPTED">Exempted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gdprComments">GDPR Consent Comments</Label>
            <Input
              id="gdprComments"
              value={gdprComments}
              onChange={(e) => setGdprComments(e.target.value)}
              placeholder="Enter GDPR consent comments"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSave} disabled={isSaveDisabled}>
            {isSaving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              t('common.save')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
