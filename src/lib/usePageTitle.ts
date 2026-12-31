import { useEffect } from 'react'
import { useT } from '../i18n'
/** Every page calls this with its translated title. */
export function usePageTitle(title: string) {
  const { siteName } = useT('common')
  useEffect(() => { document.title = title === siteName ? siteName : `${title} | ${siteName}` }, [title, siteName])
}
