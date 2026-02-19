/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BlueprintProvider } from './context/BlueprintContext';
import { Layout } from './components/Layout';

export default function App() {
  return (
    <BlueprintProvider>
      <Layout />
    </BlueprintProvider>
  );
}
